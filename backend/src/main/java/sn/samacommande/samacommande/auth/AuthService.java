package sn.samacommande.samacommande.auth;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import sn.samacommande.samacommande.user.User;
import sn.samacommande.samacommande.user.UserRepository;

@Service
public class AuthService {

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
}