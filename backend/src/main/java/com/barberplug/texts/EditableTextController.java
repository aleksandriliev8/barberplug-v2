package com.barberplug.texts;

import com.barberplug.web.ApiError;
import java.util.Map;
import java.util.TreeMap;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

/**
 * Editable Texts API. GET /api/texts is public (Visitors); /api/admin/texts needs the signed-in
 * Owner (see SecurityConfig).
 */
@RestController
class EditableTextController {

    private final EditableTextService texts;

    EditableTextController(EditableTextService texts) {
        this.texts = texts;
    }

    record Wording(String bg, String en) {}

    /** The Owner's changes, keyed by text key. Texts missing here use their default wording. */
    @GetMapping("/api/texts")
    Map<String, Wording> changed() {
        Map<String, Wording> result = new TreeMap<>();
        texts.changed().forEach(text -> result.put(text.getKey(), new Wording(text.getTextBg(), text.getTextEn())));
        return result;
    }

    @PutMapping("/api/admin/texts/{key}")
    ResponseEntity<?> save(@PathVariable String key, @RequestBody Wording wording) {
        Map<String, String> problems = texts.save(known(key), wording.bg(), wording.en());
        if (!problems.isEmpty()) {
            return ResponseEntity.badRequest().body(ApiError.fields(problems));
        }
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/api/admin/texts/{key}")
    ResponseEntity<Void> reset(@PathVariable String key) {
        texts.reset(known(key));
        return ResponseEntity.noContent().build();
    }

    private static EditableTextKey known(String key) {
        return EditableTextKey.fromKey(key).orElseThrow(UnknownTextException::new);
    }

    static class UnknownTextException extends RuntimeException {}

    @ExceptionHandler(UnknownTextException.class)
    @ResponseStatus(HttpStatus.NOT_FOUND)
    ApiError unknown() {
        return ApiError.of("not_found");
    }
}
