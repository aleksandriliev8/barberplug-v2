-- Editable Texts (GLOSSARY.md): only the Owner's changes are stored here. The list of texts
-- and their default wording live in code; a text without a row shows its default.
CREATE TABLE editable_text (
    text_key   VARCHAR(60)   PRIMARY KEY,
    text_bg    VARCHAR(3000) NOT NULL,
    text_en    VARCHAR(3000) NOT NULL,
    updated_at TIMESTAMPTZ   NOT NULL DEFAULT now()
);
