package com.barberplug.texts;

import java.util.Arrays;
import java.util.Optional;

/**
 * Every Editable Text the Owner may change, with its length limit. The default wording lives in
 * the frontend (frontend/app/content/editable-texts.ts), which must list the same keys.
 */
public enum EditableTextKey {
    HOME_HEADLINE("home.headline", EditableTextKey.LINE),
    HOME_SUBLINE("home.subline", EditableTextKey.LINE),
    LEARN_MORE_LEAD("learnMore.lead", EditableTextKey.LINE),
    LEARN_MORE_STORY_TITLE("learnMore.storyTitle", EditableTextKey.LINE),
    LEARN_MORE_STORY_BODY("learnMore.storyBody", EditableTextKey.STORY),
    SHOP_LEAD("shop.lead", EditableTextKey.LINE),
    GALLERY_LEAD("gallery.lead", EditableTextKey.LINE),
    LOCATION_LEAD("location.lead", EditableTextKey.LINE),
    HELP_LEAD("help.lead", EditableTextKey.LINE);

    /** A title or one-line text. */
    static final int LINE = 120;
    /** The Learn More story: several paragraphs separated by blank lines. */
    static final int STORY = 3000;

    private final String key;
    private final int maxLength;

    EditableTextKey(String key, int maxLength) {
        this.key = key;
        this.maxLength = maxLength;
    }

    public String key() {
        return key;
    }

    public int maxLength() {
        return maxLength;
    }

    public static Optional<EditableTextKey> fromKey(String key) {
        return Arrays.stream(values()).filter(value -> value.key.equals(key)).findFirst();
    }
}
