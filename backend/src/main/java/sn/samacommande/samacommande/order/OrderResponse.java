package sn.samacommande.samacommande.order;

import java.time.Instant;
import java.util.List;

public record OrderResponse(
    Long id,
    Long tripId,
    Long shopId,
    String shopName,
    String status,
    List<OrderItemResponse> items,
    String courierFirstName,
    int deliveryRoom,
    String deliveryPavilion,
    int deliveryFee,
    int itemsTotal,
    int total,
    Instant createdAt
) {
    public static OrderResponse from(Order order) {
        return new OrderResponse(
            order.getId(),
            order.getTrip().getId(),
            order.getShop().getId(),
            order.getShop().getName(),
            order.getStatus().name(),
            order.getItems().stream().map(OrderItemResponse::from).toList(),
            order.getTrip().getCourier().getUser().getFirstName(),
            order.getDeliveryRoom(),
            String.valueOf(order.getDeliveryPavilion()),
            order.getDeliveryFee(),
            order.getItemsTotal(),
            order.getTotal(),
            order.getCreatedAt()
        );
    }
}
