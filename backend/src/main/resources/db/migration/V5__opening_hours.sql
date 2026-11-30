-- Opening Hours (GLOSSARY.md): a weekly schedule plus Special Days.
-- A day is closed when opens/closes are both NULL; otherwise it is open for one range that ends
-- the same day.

-- One row per ISO weekday: 1 = Monday ... 7 = Sunday.
CREATE TABLE weekly_hours (
    day_of_week INTEGER     PRIMARY KEY CHECK (day_of_week BETWEEN 1 AND 7),
    opens       TIME,
    closes      TIME,
    updated_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
    CHECK ((opens IS NULL AND closes IS NULL) OR (opens IS NOT NULL AND closes > opens))
);

-- TODO-CONTENT: placeholder hours until the shop confirms them; the Owner edits them in the admin area.
INSERT INTO weekly_hours (day_of_week, opens, closes) VALUES
    (1, '10:00', '20:00'),
    (2, '10:00', '20:00'),
    (3, '10:00', '20:00'),
    (4, '10:00', '20:00'),
    (5, '10:00', '20:00'),
    (6, '10:00', '20:00'),
    (7, NULL, NULL);

-- A date whose hours differ from the weekly schedule. At most one per date.
CREATE TABLE special_day (
    day        DATE         PRIMARY KEY,
    opens      TIME,
    closes     TIME,
    note_bg    VARCHAR(120),
    note_en    VARCHAR(120),
    created_at TIMESTAMPTZ  NOT NULL DEFAULT now(),
    CHECK ((opens IS NULL AND closes IS NULL) OR (opens IS NOT NULL AND closes > opens))
);
