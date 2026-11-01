package sn.samacommande.samacommande.auth;

import java.nio.charset.StandardCharsets;
import java.security.GeneralSecurityException;
import java.util.Base64;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class PinHasher {

    private final BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();
    private final byte[] pepper;

    public PinHasher(@Value("${app.security.pin-pepper}") String pepper) {
        if (pepper == null || pepper.length() < 32) {
            throw new IllegalStateException("Le poivre des PIN est absent ou trop court (32 caractères minimum).");
        }
        this.pepper = pepper.getBytes(StandardCharsets.UTF_8);
    }

    public String hash(String pin) {
        return encoder.encode(prehash(pin));
    }

    public boolean matches(String pin, String hash) {
        return encoder.matches(prehash(pin), hash);
    }

    // PIN + poivre -> empreinte HMAC, puis BCrypt par-dessus
    private String prehash(String pin) {
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(pepper, "HmacSHA256"));
            return Base64.getEncoder().encodeToString(mac.doFinal(pin.getBytes(StandardCharsets.UTF_8)));
        } catch (GeneralSecurityException e) {
            throw new IllegalStateException(e);
        }
    }
}