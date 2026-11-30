package com.barberplug.contact;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.barberplug.IntegrationTest;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import java.util.concurrent.atomic.AtomicInteger;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.testcontainers.containers.localstack.LocalStackContainer;
import software.amazon.awssdk.auth.credentials.AwsBasicCredentials;
import software.amazon.awssdk.auth.credentials.StaticCredentialsProvider;
import software.amazon.awssdk.regions.Region;
import software.amazon.awssdk.services.ses.SesClient;

@IntegrationTest
class ContactMessageIntegrationTest {

    /** Each test sends from its own address, so the per-IP limit of one test never blocks another. */
    private static final AtomicInteger NEXT_IP = new AtomicInteger(1);

    @Autowired
    private MockMvc mvc;

    @Autowired
    private ObjectMapper json;

    @Autowired
    private ContactMessageRepository messages;

    @Autowired
    private ContactMessageService service;

    @Autowired
    private ContactProperties properties;

    @Autowired
    private LocalStackContainer localStack;

    private String ip;

    @BeforeEach
    void noMessages() {
        messages.deleteAll();
        ip = "10.0.0." + NEXT_IP.getAndIncrement();
    }

    private ResultActions send(String body) throws Exception {
        return mvc.perform(post("/api/contact-messages")
                .with(csrf())
                .with(request -> {
                    request.setRemoteAddr(ip);
                    return request;
                })
                .contentType(MediaType.APPLICATION_JSON)
                .content(body));
    }

    private static String message(String text) {
        return """
                {"name":"Иван Петров","email":"ivan@example.com","phone":"+359 88 123 4567",
                 "message":"%s","locale":"en","website":""}""".formatted(text);
    }

    /** Emails LocalStack "sent", from its developer endpoint. */
    private List<JsonNode> sentEmails() throws Exception {
        var response = HttpClient.newHttpClient().send(
                HttpRequest.newBuilder(URI.create(localStack.getEndpoint() + "/_aws/ses")).build(),
                HttpResponse.BodyHandlers.ofString());
        List<JsonNode> sent = new ArrayList<>();
        json.readTree(response.body()).path("messages").forEach(sent::add);
        return sent;
    }

    private JsonNode sentWith(String text) throws Exception {
        return sentEmails().stream()
                .filter(mail -> mail.path("Body").path("text_part").asText().contains(text))
                .findFirst()
                .orElse(null);
    }

    private SesClient ses() {
        return SesClient.builder()
                .endpointOverride(localStack.getEndpoint())
                .region(Region.of(localStack.getRegion()))
                .credentialsProvider(StaticCredentialsProvider.create(AwsBasicCredentials.create("test", "test")))
                .build();
    }

    @Test
    void aMessageIsSavedAndEmailedToTheShopInBulgarian() throws Exception {
        String text = "Do you cut kids' hair? " + UUID.randomUUID();
        send(message(text)).andExpect(status().isAccepted());

        ContactMessage saved = messages.findAll().getFirst();
        assertThat(saved.getEmailedAt()).isNotNull();
        assertThat(saved.getPhone()).isEqualTo("+359 88 123 4567");

        JsonNode mail = sentWith(text);
        assertThat(mail).isNotNull();
        assertThat(mail.path("Source").asText()).isEqualTo(properties.from());
        assertThat(mail.path("Destination").path("ToAddresses").get(0).asText()).isEqualTo(properties.to());
        assertThat(mail.path("Subject").asText()).isEqualTo("Ново съобщение от сайта – Иван Петров");
        assertThat(mail.path("Body").path("text_part").asText())
                .contains("Имейл: ivan@example.com")
                .contains("Език на сайта: английски");
    }

    @Test
    void requiredFieldsAndFormatsAreChecked() throws Exception {
        send("""
                {"name":" ","email":"not-an-email","phone":"call me","message":"","locale":"en"}""")
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fields.name").value("required"))
                .andExpect(jsonPath("$.fields.email").value("invalid"))
                .andExpect(jsonPath("$.fields.phone").value("invalid"))
                .andExpect(jsonPath("$.fields.message").value("required"));

        send(message("x".repeat(2001)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fields.message").value("too_long"));

        assertThat(messages.count()).isZero();
    }

    @Test
    void theHoneypotLooksLikeSuccessButStoresNothing() throws Exception {
        send(message("Cheap watches").replace("\"website\":\"\"", "\"website\":\"http://spam.test\""))
                .andExpect(status().isAccepted());

        assertThat(messages.count()).isZero();
    }

    @Test
    void oneAddressCanSendFiveMessagesAnHour() throws Exception {
        for (int i = 0; i < ContactMessageController.MAX_PER_HOUR; i++) {
            send(message("Message " + i)).andExpect(status().isAccepted());
        }

        send(message("One too many"))
                .andExpect(status().isTooManyRequests())
                .andExpect(header().exists("Retry-After"))
                .andExpect(jsonPath("$.error").value("too_many_messages"));
        assertThat(messages.count()).isEqualTo(ContactMessageController.MAX_PER_HOUR);
    }

    @Test
    void aFailedEmailIsKeptAndRetriedLater() throws Exception {
        String text = "Retry me " + UUID.randomUUID();
        try (SesClient ses = ses()) {
            // Without a verified sender LocalStack refuses to send, like SES would.
            ses.deleteIdentity(request -> request.identity(properties.from()));
            send(message(text)).andExpect(status().isAccepted());

            ContactMessage failed = messages.findAll().getFirst();
            assertThat(failed.getEmailedAt()).isNull();
            assertThat(failed.getEmailAttempts()).isEqualTo(1);
            assertThat(sentWith(text)).isNull();

            ses.verifyEmailIdentity(request -> request.emailAddress(properties.from()));
        }

        service.emailPending();

        ContactMessage retried = messages.findAll().getFirst();
        assertThat(retried.getEmailedAt()).isNotNull();
        assertThat(retried.getEmailAttempts()).isEqualTo(2);
        assertThat(sentWith(text)).isNotNull();
    }

    @Test
    void messagesAreDeletedAfterTwelveMonths() {
        Instant now = Instant.now();
        messages.save(new ContactMessage("Old", "old@example.com", null, "Old", "bg", now.minus(400, ChronoUnit.DAYS)));
        messages.save(new ContactMessage("New", "new@example.com", null, "New", "bg", now.minus(300, ChronoUnit.DAYS)));

        service.deleteOld();

        assertThat(messages.findAll()).extracting(ContactMessage::getName).containsExactly("New");
    }

    @Test
    void aNameCannotAddLinesToTheSubject() {
        var message = new ContactMessage("Eve\r\nBcc: someone@example.com", "eve@example.com", null, "Hi", "bg", Instant.now());

        assertThat(ContactMailer.subject(message)).doesNotContain("\n").doesNotContain("\r");
    }
}
