package com.barberplug.texts;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;

/** The Owner's wording for one Editable Text. No row means the default wording is shown. */
@Entity
@Table(name = "editable_text")
public class EditableText {

    @Id
    @Column(name = "text_key")
    private String key;

    @Column(name = "text_bg", nullable = false)
    private String textBg;

    @Column(name = "text_en", nullable = false)
    private String textEn;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    protected EditableText() {
        // for JPA
    }

    EditableText(String key, String textBg, String textEn, Instant now) {
        this.key = key;
        change(textBg, textEn, now);
    }

    void change(String textBg, String textEn, Instant now) {
        this.textBg = textBg;
        this.textEn = textEn;
        this.updatedAt = now;
    }

    public String getKey() {
        return key;
    }

    public String getTextBg() {
        return textBg;
    }

    public String getTextEn() {
        return textEn;
    }
}
