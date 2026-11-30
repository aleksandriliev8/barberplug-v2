-- Contact Messages (GLOSSARY.md): saved first, then emailed to the shop (ADR-0007).
-- Deleted 12 months after they arrive (ADR-0010).
CREATE TABLE contact_message (
    id             UUID          PRIMARY KEY,
    name           VARCHAR(100)  NOT NULL,
    email          VARCHAR(254)  NOT NULL,
    phone          VARCHAR(40),
    message        VARCHAR(2000) NOT NULL,
    -- The Locale the Visitor used, so the shop knows which language to answer in.
    locale         VARCHAR(2)    NOT NULL CHECK (locale IN ('bg', 'en')),
    created_at     TIMESTAMPTZ   NOT NULL,
    -- NULL until the email to the shop went out.
    emailed_at     TIMESTAMPTZ,
    email_attempts INTEGER       NOT NULL DEFAULT 0
);

-- The retry job looks for messages not emailed yet.
CREATE INDEX contact_message_not_emailed_idx ON contact_message (created_at) WHERE emailed_at IS NULL;
