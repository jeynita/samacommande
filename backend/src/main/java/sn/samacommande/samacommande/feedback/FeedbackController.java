package sn.samacommande.samacommande.feedback;

import java.util.List;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
public class FeedbackController {

    private final JdbcTemplate jdbc;

    public FeedbackController(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    @PostMapping("/api/feedback")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void send(@AuthenticationPrincipal Jwt jwt, @RequestBody Map<String, String> body) {
        String message = body.getOrDefault("message", "").trim();
        if (message.isEmpty() || message.length() > 1000) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Message vide ou trop long.");
        }
        jdbc.update("INSERT INTO feedback (user_id, message) VALUES (?, ?)",
                Long.valueOf(jwt.getSubject()), message);
    }

    @GetMapping("/api/admin/feedback")
    public List<Map<String, Object>> list(@AuthenticationPrincipal Jwt jwt) {
        Integer admin = jdbc.queryForObject(
                "SELECT count(*) FROM users WHERE id = ? AND is_admin AND NOT is_suspended",
                Integer.class, Long.valueOf(jwt.getSubject()));
        if (admin == null || admin == 0) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Reserve a l'administrateur.");
        }
        return jdbc.queryForList("SELECT f.id, f.message, u.phone FROM feedback f "
                + "JOIN users u ON u.id = f.user_id ORDER BY f.created_at DESC LIMIT 100");
    }
}