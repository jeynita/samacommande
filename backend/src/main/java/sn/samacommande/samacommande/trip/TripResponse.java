package sn.samacommande.samacommande.trip;

import java.time.Instant;
import java.util.List;

public record TripResponse(
    Long id,
    Long courierId,
    String courierFirstName,
    char pavilion,
    int roomNumber,
    List<String> shops,
    Instant departsAt,
    Instant closesAt,
    Integer maxOrders,
    int deliveryFee,
    TripStatus status
) {
    public static TripResponse from(Trip trip) {
        var user = trip.getCourier().getUser();

        return new TripResponse(
            trip.getId(),
            trip.getCourier().getUserId(),
            user.getFirstName(),
            user.getPavilion(),
            user.getRoomNumber(),
            trip.getShops().stream()
                .map(shop -> shop.getName())
                .sorted()
                .toList(),
            trip.getDepartsAt(),
            trip.getClosesAt(),
            trip.getMaxOrders(),
            trip.getCourier().getDefaultFee(),
            trip.getStatus()
        );
    }
}