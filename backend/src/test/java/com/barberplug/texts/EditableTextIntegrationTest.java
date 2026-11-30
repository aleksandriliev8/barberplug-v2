package com.barberplug.texts;

import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.barberplug.IntegrationTest;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.test.web.servlet.request.RequestPostProcessor;

@IntegrationTest
class EditableTextIntegrationTest {

    @Autowired
    private MockMvc mvc;

    @Autowired
    private EditableTextRepository texts;

    private static RequestPostProcessor owner() {
        return user("owner@test.local").roles("OWNER");
    }

    @BeforeEach
    void noChanges() {
        texts.deleteAll();
    }

    private ResultActions save(String key, String body) throws Exception {
        return mvc.perform(put("/api/admin/texts/" + key)
                .with(owner())
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content(body));
    }

    @Test
    void visitorsSeeNoChangesUntilTheOwnerSavesOne() throws Exception {
        mvc.perform(get("/api/texts")).andExpect(status().isOk()).andExpect(content().json("{}"));

        save("home.headline", "{\"bg\":\"  Нов слоган \",\"en\":\"New slogan\"}").andExpect(status().isNoContent());

        mvc.perform(get("/api/texts"))
                .andExpect(jsonPath("$['home.headline'].bg").value("Нов слоган"))
                .andExpect(jsonPath("$['home.headline'].en").value("New slogan"));
    }

    @Test
    void savingAgainReplacesTheWording() throws Exception {
        save("help.lead", "{\"bg\":\"Първо\",\"en\":\"First\"}").andExpect(status().isNoContent());
        save("help.lead", "{\"bg\":\"Второ\",\"en\":\"Second\"}").andExpect(status().isNoContent());

        mvc.perform(get("/api/texts")).andExpect(jsonPath("$['help.lead'].en").value("Second"));
    }

    @Test
    void theStoryKeepsParagraphBreaks() throws Exception {
        save("learnMore.storyBody", "{\"bg\":\"Едно.\\r\\n\\r\\nДве.\",\"en\":\"One.\\n\\nTwo.\"}")
                .andExpect(status().isNoContent());

        mvc.perform(get("/api/texts")).andExpect(jsonPath("$['learnMore.storyBody'].bg").value("Едно.\n\nДве."));
    }

    @Test
    void bothLanguagesAreRequired() throws Exception {
        save("home.headline", "{\"bg\":\"Слоган\",\"en\":\"   \"}")
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error").value("validation_failed"))
                .andExpect(jsonPath("$.fields.en").value("required"))
                .andExpect(jsonPath("$.fields.bg").doesNotExist());
    }

    @Test
    void eachTextHasALengthLimit() throws Exception {
        save("home.headline", "{\"bg\":\"" + "я".repeat(121) + "\",\"en\":\"ok\"}")
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fields.bg").value("too_long"));

        // The story allows much more.
        save("learnMore.storyBody", "{\"bg\":\"" + "я".repeat(3000) + "\",\"en\":\"ok\"}")
                .andExpect(status().isNoContent());
    }

    @Test
    void resetGoesBackToTheDefault() throws Exception {
        save("shop.lead", "{\"bg\":\"Скоро\",\"en\":\"Soon\"}").andExpect(status().isNoContent());

        mvc.perform(delete("/api/admin/texts/shop.lead").with(owner()).with(csrf()))
                .andExpect(status().isNoContent());

        mvc.perform(get("/api/texts")).andExpect(content().json("{}"));
    }

    @Test
    void unknownTextsAreRejected() throws Exception {
        save("footer.rights", "{\"bg\":\"а\",\"en\":\"a\"}")
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.error").value("not_found"));
    }

    @Test
    void onlyTheOwnerCanChangeTexts() throws Exception {
        mvc.perform(put("/api/admin/texts/home.headline")
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"bg\":\"а\",\"en\":\"a\"}"))
                .andExpect(status().isUnauthorized());
    }
}
