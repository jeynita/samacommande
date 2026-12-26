package sn.samacommande.samacommande.courier;

import java.util.List;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
public class CourierController {

    private final CourierService service;

    public CourierController(CourierService service) {
        this.service = service;
    }

    @PostMapping("/courier/applications")
    @ResponseStatus(HttpStatus.CREATED)
    public CourierProfileResponse apply(
            @AuthenticationPrincipal Jwt jwt,
            @Valid @RequestBody CourierApplicationRequest request) {
        return service.apply(userId(jwt), request);
    }

    @GetMapping("/courier/me")
    public CourierProfileResponse myProfile(@AuthenticationPrincipal Jwt jwt) {
        return service.getMyProfile(userId(jwt));
    }

    @GetMapping("/admin/couriers/pending")
    public List<CourierProfileResponse> pending(@AuthenticationPrincipal Jwt jwt) {
        return service.getPendingApplications(userId(jwt));
    }

    @PostMapping("/admin/couriers/{userId}/approve")
    public CourierProfileResponse approve(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable Long userId) {
        return service.review(userId(jwt), userId, true);
    }

    @PostMapping("/admin/couriers/{userId}/reject")
    public CourierProfileResponse reject(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable Long userId) {
        return service.review(userId(jwt), userId, false);
    }

    private Long userId(Jwt jwt) {
        return Long.valueOf(jwt.getSubject());
    }

    @GetMapping("/courier/{courierId}/payment-methods")
    public List<PaymentProvider> paymentMethods(@PathVariable Long courierId) {
        return service.paymentMethods(courierId);
    }
}