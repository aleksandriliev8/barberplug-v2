package com.barberplug.texts;

import java.time.Clock;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class EditableTextService {

    private final EditableTextRepository texts;
    private final Clock clock;

    EditableTextService(EditableTextRepository texts, Clock clock) {
        this.texts = texts;
        this.clock = clock;
    }

    /** Only the texts the Owner changed; keys no longer in code are left out. */
    @Transactional(readOnly = true)
    public List<EditableText> changed() {
        return texts.findAll().stream()
                .filter(text -> EditableTextKey.fromKey(text.getKey()).isPresent())
                .toList();
    }

    /**
     * Saves both wordings, or returns a problem code per Locale field ("bg"/"en"):
     * {@code required} when blank, {@code too_long} over the key's limit.
     */
    @Transactional
    public Map<String, String> save(EditableTextKey key, String textBg, String textEn) {
        String bg = normalize(textBg);
        String en = normalize(textEn);

        Map<String, String> problems = new LinkedHashMap<>();
        check(key, bg).ifPresent(problem -> problems.put("bg", problem));
        check(key, en).ifPresent(problem -> problems.put("en", problem));
        if (!problems.isEmpty()) {
            return problems;
        }

        texts.findById(key.key()).ifPresentOrElse(
                text -> text.change(bg, en, clock.instant()),
                () -> texts.save(new EditableText(key.key(), bg, en, clock.instant())));
        return Map.of();
    }

    /** Back to the default wording. */
    @Transactional
    public void reset(EditableTextKey key) {
        texts.deleteById(key.key());
    }

    /** Trimmed, with Windows line breaks turned into plain ones (blank lines separate paragraphs). */
    private static String normalize(String text) {
        return text == null ? "" : text.replace("\r\n", "\n").replace('\r', '\n').strip();
    }

    private static Optional<String> check(EditableTextKey key, String text) {
        if (text.isEmpty()) {
            return Optional.of("required");
        }
        if (text.codePointCount(0, text.length()) > key.maxLength()) {
            return Optional.of("too_long");
        }
        return Optional.empty();
    }
}
