package sn.samacommande.samacommande.trip;

import java.time.Instant;
import java.util.LinkedHashSet;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import sn.samacommande.samacommande.courier.CourierProfile;
import sn.samacommande.samacommande.courier.CourierProfileRepository;
import sn.samacommande.samacommande.courier.CourierProfileStatus;
import sn.samacommande.samacommande.shop.Shop;
import sn.samacommande.samacommande.shop.ShopRepository;
import sn.samacommande.samacommande.user.User;
import sn.samacommande.samacommande.user.UserRepository;

@Service
public class TripService {

    private final TripRepository trips;
    private final CourierProfileRepository profiles;
    private final ShopRepository shops;
    private final UserRepository users;
    private final sn.samacommande.samacommande.push.PushService push;

    public TripService(TripRepository trips, CourierProfileRepository profiles,
                       ShopRepository shops, UserRepository users,
                       sn.samacommande.samacommande.push.PushService push) {
        this.trips = trips;
        this.profiles = profiles;
        this.shops = shops;
        this.users = users;
        this.push = push;
    }

    @Transactional(readOnly = true)
    public List<TripResponse> getOpenTrips() {
        return trips.findByStatusAndClosesAtAfterOrderByDepartsAtAsc(
            TripStatus.OPEN, Instant.now()
        ).stream().map(TripResponse::from).toList();
    }

    @Transactional
    public TripResponse create(Long userId, TripRequest request) {
        User user = users.findById(userId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED));

        if (user.isSuspended()) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN);
        }

        CourierProfile profile = profiles.findByUserId(userId)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.FORBIDDEN, "Profil livreur non approuvé."
            ));

        if (profile.getStatus() != CourierProfileStatus.APPROVED) {
            throw new ResponseStatusException(
                HttpStatus.FORBIDDEN, "Profil livreur non approuvé."
            );
        }

        if (!request.closesAt().isBefore(request.departsAt())) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST, "La fermeture doit précéder le départ."
            );
        }

        var shopIds = new LinkedHashSet<>(request.shopIds());

        if (shopIds.size() != request.shopIds().size()) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST, "Une boutique ne peut apparaître deux fois."
            );
        }

        List<Shop> selectedShops = shops.findAllById(shopIds);

        if (selectedShops.size() != shopIds.size()
            || selectedShops.stream().anyMatch(shop -> !shop.isActive())) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST, "Une boutique est invalide ou inactive."
            );
        }

        Trip trip = new Trip(
            profile, request.departsAt(), request.closesAt(),
            request.maxOrders(), new LinkedHashSet<>(selectedShops)
        );

        Trip saved = trips.save(trip);
        push.notifyNewTrip(userId, user.getFirstName(),
                selectedShops.stream().map(Shop::getName).toList(), request.closesAt());
        return TripResponse.from(saved);
    }

    @Transactional
    public void close(Long userId, Long tripId) {
        Trip trip = trips.findForUpdate(tripId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Trajet introuvable."));
        if (!trip.getCourier().getUserId().equals(userId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Ce trajet n'est pas le tien.");
        }
        trip.close();
    }
}