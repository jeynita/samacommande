package sn.samacommande.samacommande.push;

import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.concurrent.CompletableFuture;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;

@Service
public class PushService {

    private static final Logger LOG = LoggerFactory.getLogger(PushService.class);

    private final JdbcTemplate jdbc;
    private final String publicKey;
    private final String privateKey;

    public PushService(JdbcTemplate jdbc,
                       @Value("${APP_PUSH_PUBLIC_KEY:}") String publicKey,
                       @Value("${APP_PUSH_PRIVATE_KEY:}") String privateKey) {
        this.jdbc = jdbc;
        this.publicKey = publicKey.trim();
        this.privateKey = privateKey.trim();
    }

    public String publicKey() {
        return privateKey.isEmpty() ? "" : publicKey;
    }

    /** Envoie apres la validation de la transaction, sans ralentir la requete. */
    public void notifyAfterCommit(Long userId, String message) {
        if (publicKey().isEmpty()) {
            return;
        }
        TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
            @Override
            public void afterCommit() {
                CompletableFuture.runAsync(() -> send(userId, message));
            }
        });
    }

    public void notifyNewTrip(Long courierId, String name, List<String> shops, Instant closesAt) {
        if (publicKey().isEmpty()) {
            return;
        }
        ZoneId dakar = ZoneId.of("Africa/Dakar");
        var closing = closesAt.atZone(dakar);
        String pattern = closing.toLocalDate().equals(LocalDate.now(dakar)) ? "HH:mm" : "dd/MM HH:mm";
        String message = (name + " part : " + String.join(", ", shops) + ". Fin des commandes : "
                + closing.format(DateTimeFormatter.ofPattern(pattern))).replaceAll("[\"\\\\\\p{Cntrl}]", " ");
        TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
            @Override
            public void afterCommit() {
                CompletableFuture.runAsync(() -> jdbc.queryForList(
                        "SELECT a.user_id FROM trip_alerts a JOIN users u ON u.id = a.user_id "
                                + "WHERE a.user_id <> ? AND NOT u.is_suspended", Long.class, courierId)
                        .forEach(id -> send(id, message)));
            }
        });
    }

    /** Les messages sont fixes : ne pas y mettre de texte saisi par un utilisateur. */
    private void send(Long userId, String message) {
        try {
            String json = "{\"title\":\"SamaCommande\",\"body\":\"" + message + "\"}";
            var rows = jdbc.queryForList(
                    "SELECT endpoint, p256dh, auth FROM push_subscriptions WHERE user_id = ?", userId);
            for (var row : rows) {
                String endpoint = (String) row.get("endpoint");
                try {
                    int status = WebPush.send(endpoint, (String) row.get("p256dh"),
                            (String) row.get("auth"), json, publicKey, privateKey);
                    if (status == 404 || status == 410) {
                        jdbc.update("DELETE FROM push_subscriptions WHERE endpoint = ?", endpoint);
                    } else if (status >= 300) {
                        LOG.warn("Notification refusee : {}", status);
                    }
                } catch (Exception e) {
                    LOG.warn("Notification non envoyee : {}", e.getClass().getSimpleName());
                }
            }
        } catch (Exception e) {
            LOG.warn("Notifications indisponibles : {}", e.getClass().getSimpleName());
        }
    }
}
