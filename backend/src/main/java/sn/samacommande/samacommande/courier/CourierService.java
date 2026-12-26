package sn.samacommande.samacommande.courier;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import sn.samacommande.samacommande.user.User;
import sn.samacommande.samacommande.user.UserRepository;

@Service
public class CourierService {

    private final CourierProfileRepository profiles;
    private final CourierPaymentAccountRepository paymentAccounts;
    private final UserRepository users;

    public CourierService(
            CourierProfileRepository profiles,
            CourierPaymentAccountRepository paymentAccounts,
            UserRepository users) {
        this.profiles = profiles;
        this.paymentAccounts = paymentAccounts;
        this.users = users;
    }

    @Transactional
    public CourierProfileResponse apply(
            Long userId,
            CourierApplicationRequest request) {

        User user = users.findById(userId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED));

        if (user.isSuspended() || user.isAdmin()) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN);
        }

        if (request.defaultFee() != 150 && request.defaultFee() != 200) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Les frais doivent être de 150 ou 200 FCFA."
            );
        }

        CourierProfile existing = profiles.findByUserId(userId).orElse(null);

        if (existing != null) {
            throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "Une demande existe déjà pour ce compte."
            );
        }

        // Conservation du champ historique avec le numéro Wave.
        String wave = request.waveNumber();
        String orange = request.orangeMoneyNumber();
        if (wave == null && orange == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Donne au moins un numero.");
        }

        CourierProfile profile = new CourierProfile(
            user,
            wave != null ? wave : orange,
            wave != null ? PaymentProvider.WAVE : PaymentProvider.ORANGE_MONEY,
            request.defaultFee()
        );

        profiles.save(profile);

        List<CourierPaymentAccount> accounts = new java.util.ArrayList<>();
        if (wave != null) accounts.add(new CourierPaymentAccount(userId, PaymentProvider.WAVE, wave));
        if (orange != null) accounts.add(new CourierPaymentAccount(userId, PaymentProvider.ORANGE_MONEY, orange));
        paymentAccounts.saveAll(accounts);

        return response(profile);
    }

    @Transactional(readOnly = true)
    public CourierProfileResponse getMyProfile(Long userId) {
        CourierProfile profile = profiles.findByUserId(userId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));

        return response(profile);
    }

    @Transactional(readOnly = true)
    public List<CourierProfileResponse> getPendingApplications(Long adminId) {
        requireAdmin(adminId);

        return profiles.findByStatusOrderByUserIdAsc(CourierProfileStatus.PENDING)
            .stream()
            .map(this::response)
            .toList();
    }

    @Transactional
    public CourierProfileResponse review(
            Long adminId,
            Long userId,
            boolean approve) {

        requireAdmin(adminId);

        CourierProfile profile = profiles.findByUserId(userId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));

        if (profile.getStatus() != CourierProfileStatus.PENDING) {
            throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "Cette demande a déjà été traitée."
            );
        }

        User user = profile.getUser();

        if (approve) {
            profile.approve();
            user.approveCourier();
        } else {
            profile.reject();
        }

        return response(profile);
    }

    private CourierProfileResponse response(CourierProfile profile) {
        List<CourierPaymentAccount> accounts =
            paymentAccounts.findByUserId(profile.getUserId());

        return CourierProfileResponse.from(profile, accounts);
    }

    private void requireAdmin(Long userId) {
        User admin = users.findById(userId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED));

        if (!admin.isAdmin() || admin.isSuspended()) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN);
        }
    }

    @Transactional(readOnly = true)
    public List<PaymentProvider> paymentMethods(Long courierUserId) {
        return paymentAccounts.findByUserId(courierUserId).stream()
            .map(CourierPaymentAccount::getPaymentProvider)
            .toList();
    }
}