package com.barberplug.contact;

import java.net.URI;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;
import software.amazon.awssdk.auth.credentials.AwsBasicCredentials;
import software.amazon.awssdk.auth.credentials.DefaultCredentialsProvider;
import software.amazon.awssdk.auth.credentials.StaticCredentialsProvider;
import software.amazon.awssdk.regions.Region;
import software.amazon.awssdk.services.ses.SesClient;

/** Emails a Contact Message to the shop, in Bulgarian, with the Visitor as Reply-To. */
@Component
class ContactMailer {

    private static final Logger log = LoggerFactory.getLogger(ContactMailer.class);
    private static final ZoneId SHOP_ZONE = ZoneId.of("Europe/Sofia");
    private static final DateTimeFormatter WHEN = DateTimeFormatter.ofPattern("dd.MM.yyyy HH:mm").withZone(SHOP_ZONE);
    private static final String UTF_8 = "UTF-8";

    private final ContactProperties properties;
    private final SesClient ses;

    ContactMailer(ContactProperties properties) {
        this.properties = properties;
        var builder = SesClient.builder().region(Region.of(properties.region()));
        if (StringUtils.hasText(properties.endpoint())) {
            // LocalStack: any credentials work.
            builder.endpointOverride(URI.create(properties.endpoint()))
                    .credentialsProvider(StaticCredentialsProvider.create(AwsBasicCredentials.create("test", "test")));
        } else {
            // AWS: the ECS task role.
            builder.credentialsProvider(DefaultCredentialsProvider.builder().build());
        }
        this.ses = builder.build();
    }

    /** Locally, LocalStack refuses to send from an address that was never verified. */
    @EventListener(ApplicationReadyEvent.class)
    void verifySenderIfAsked() {
        if (properties.verifySender()) {
            ses.verifyEmailIdentity(request -> request.emailAddress(properties.from()));
            log.info("Verified sender {} for Contact Message emails", properties.from());
        }
    }

    /** Throws when SES refuses or cannot be reached; the caller retries later. */
    void send(ContactMessage message) {
        ses.sendEmail(request -> request
                .source(properties.from())
                .destination(to -> to.toAddresses(properties.to()))
                .replyToAddresses(message.getEmail())
                .message(mail -> mail
                        .subject(subject -> subject.charset(UTF_8).data(subject(message)))
                        .body(body -> body.text(text -> text.charset(UTF_8).data(body(message))))));
    }

    static String subject(ContactMessage message) {
        return "Ново съобщение от сайта – " + oneLine(message.getName());
    }

    static String body(ContactMessage message) {
        String language = "bg".equals(message.getLocale()) ? "български" : "английски";
        String phone = StringUtils.hasText(message.getPhone()) ? message.getPhone() : "—";
        return """
                Ново съобщение от формата за контакт на сайта.

                Име: %s
                Имейл: %s
                Телефон: %s
                Език на сайта: %s
                Изпратено: %s

                Съобщение:
                %s

                Отговорете на този имейл и отговорът ще стигне директно до посетителя.
                """.formatted(
                        oneLine(message.getName()),
                        message.getEmail(),
                        phone,
                        language,
                        WHEN.format(message.getCreatedAt()),
                        message.getMessage());
    }

    /** A Visitor's name must not break the subject line into extra headers or lines. */
    private static String oneLine(String text) {
        return text.replaceAll("[\\r\\n]+", " ").strip();
    }
}
