package sn.samacommande.samacommande.photo;

import org.springframework.http.CacheControl;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
public class PhotoController {

    private static final int MAX_BYTES = 500_000;
    private final JdbcTemplate jdbc;

    public PhotoController(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    @GetMapping("/api/photos/{kind}/{id}")
    public ResponseEntity<byte[]> get(@PathVariable String kind, @PathVariable long id) {
        var rows = jdbc.query("SELECT data FROM photos WHERE kind = ? AND ref_id = ?",
                (rs, i) -> rs.getBytes(1), kind, id);
        if (rows.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Pas de photo.");
        }
        return ResponseEntity.ok()
                .contentType(MediaType.IMAGE_JPEG)
                .cacheControl(CacheControl.noCache())
                .body(rows.get(0));
    }

    @PostMapping(value = "/api/admin/photos/{kind}/{id}", consumes = "image/jpeg")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void save(@AuthenticationPrincipal Jwt jwt, @PathVariable String kind,
                     @PathVariable long id, @RequestBody byte[] data) {
        Integer admin = jdbc.queryForObject(
                "SELECT count(*) FROM users WHERE id = ? AND is_admin AND NOT is_suspended",
                Integer.class, Long.valueOf(jwt.getSubject()));
        if (admin == null || admin == 0) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Reserve a l'administrateur.");
        }
        boolean jpeg = data.length > 3 && (data[0] & 0xFF) == 0xFF
                && (data[1] & 0xFF) == 0xD8 && (data[2] & 0xFF) == 0xFF;
        if (!jpeg || data.length > MAX_BYTES || !(kind.equals("shop") || kind.equals("product"))) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Photo refusee.");
        }
        jdbc.update("INSERT INTO photos (kind, ref_id, data) VALUES (?, ?, ?) "
                + "ON CONFLICT (kind, ref_id) DO UPDATE SET data = EXCLUDED.data, updated_at = now()",
                kind, id, data);
    }
}