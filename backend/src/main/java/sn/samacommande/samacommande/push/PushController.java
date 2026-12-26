package sn.samacommande.samacommande.push;

import java.net.URI;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/push")
public class PushController {

    private final JdbcTemplate jdbc;
    private final PushService service;

    public PushController(JdbcTemplate jdbc, PushService service) {
        this.jdbc = jdbc;
        this.service = service;
    }

    @GetMapping("/key")
    public Map<String, String> key() {
        return Map.of("key", service.publicKey());
    }

    @PostMapping("/subscriptions")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void subscribe(@AuthenticationPrincipal Jwt jwt, @RequestBody Map<String, String> body) {
        String endpoint = body.getOrDefault("endpoint", "");
        String p256dh = body.getOrDefault("p256dh", "");
        String auth = body.getOrDefault("auth", "");
        if (!allowed(endpoint) || p256dh.length() > 200 || auth.length() > 100
                || p256dh.isEmpty() || auth.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Abonnement invalide.");
        }
        jdbc.update("INSERT INTO push_subscriptions (endpoint, user_id, p256dh, auth) VALUES (?, ?, ?, ?) "
                + "ON CONFLICT (endpoint) DO UPDATE SET user_id = EXCLUDED.user_id, "
                + "p256dh = EXCLUDED.p256dh, auth = EXCLUDED.auth",
                endpoint, Long.valueOf(jwt.getSubject()), p256dh, auth);
    }

    @GetMapping("/trip-alerts")
    public Map<String, Boolean> tripAlerts(@AuthenticationPrincipal Jwt jwt) {
        Integer n = jdbc.queryForObject("SELECT count(*) FROM trip_alerts WHERE user_id = ?",
                Integer.class, Long.valueOf(jwt.getSubject()));
        return Map.of("enabled", n != null && n > 0);
    }

    @PostMapping("/trip-alerts")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void enableTripAlerts(@AuthenticationPrincipal Jwt jwt) {
        jdbc.update("INSERT INTO trip_alerts (user_id) VALUES (?) ON CONFLICT DO NOTHING",
                Long.valueOf(jwt.getSubject()));
    }

    @DeleteMapping("/trip-alerts")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void disableTripAlerts(@AuthenticationPrincipal Jwt jwt) {
        jdbc.update("DELETE FROM trip_alerts WHERE user_id = ?", Long.valueOf(jwt.getSubject()));
    }

    /** Seuls les services de notification connus : le serveur n'appelle pas une adresse quelconque. */
    private boolean allowed(String endpoint) {
        try {
            URI uri = URI.create(endpoint);
            String host = uri.getHost();
            return endpoint.length() < 1000 && "https".equals(uri.getScheme()) && host != null
                    && (host.equals("fcm.googleapis.com") || host.endsWith(".push.apple.com")
                    || host.endsWith(".push.services.mozilla.com") || host.endsWith(".notify.windows.com"));
        } catch (IllegalArgumentException e) {
            return false;
        }
    }
}
