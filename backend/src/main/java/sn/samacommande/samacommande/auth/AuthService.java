package sn.samacommande.samacommande.auth;

import java.time.Duration;
import java.time.Instant;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import sn.samacommande.samacommande.user.User;
import sn.samacommande.samacommande.user.UserRepository;

@Service
public class AuthService {

    private static final int MAX_ATTEMPTS = 5;
    private static final Duration LOCK_DURATION = Duration.ofMinutes(15);

    private final UserRepository users;
    private final PinHasher pinHasher;

    public AuthService(UserRepository users, PinHasher pinHasher) {
        this.users = users;
        this.pinHasher = pinHasher;
    }

    @Transactional
    public User register(RegisterRequest request) {
        if (users.existsByPhone(request.phone())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Ce numéro est déjà inscrit.");
        }
        User user = new User(
                request.firstName().trim(),
                request.lastName().trim(),
                request.phone(),
                pinHasher.hash(request.pin()),
                request.pavilion().charAt(0),
                request.roomNumber());
        return users.save(user);
    }

    @Transactional(noRollbackFor = ResponseStatusException.class)
    public User login(LoginRequest request) {
        User user = users.findByPhone(request.phone())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Numéro ou PIN incorrect."));
        Instant now = Instant.now();

        if (user.isSuspended()) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Compte suspendu.");
        }
        if (user.isLocked(now)) {
            throw new ResponseStatusException(HttpStatus.TOO_MANY_REQUESTS, "Trop d'essais. Réessaie plus tard.");
        }
        if (!pinHasher.matches(request.pin(), user.getPinHash())) {
            user.registerFailure(MAX_ATTEMPTS, LOCK_DURATION, now);
            users.save(user);
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Numéro ou PIN incorrect.");
        }
        user.resetFailures();
        users.save(user);
        return user;
    }

    @Transactional(readOnly = true)
    public User get(Long id) {
        return users.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED));
    }
}