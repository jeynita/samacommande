package sn.samacommande.samacommande.trip;

import java.util.List;
import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/trips")
public class TripController {

    private final TripService service;

    public TripController(TripService service) {
        this.service = service;
    }

    @GetMapping
    public List<TripResponse> getOpenTrips() {
        return service.getOpenTrips();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public TripResponse create(
        @AuthenticationPrincipal Jwt jwt,
        @Valid @RequestBody TripRequest request
    ) {
        return service.create(Long.valueOf(jwt.getSubject()), request);
    }

    @PostMapping("/{tripId}/close")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void close(@AuthenticationPrincipal Jwt jwt, @PathVariable Long tripId) {
        service.close(Long.valueOf(jwt.getSubject()), tripId);
    }
}