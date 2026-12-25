package sn.samacommande.samacommande.order;

import java.time.Instant;
import java.util.List;

import sn.samacommande.samacommande.courier.PaymentProvider;

public record OrderResponse(
    Long id,
    Long tripId,
    Long shopId,
    String shopName,
    String status,
    List<OrderItemResponse> items,
    String courierFirstName,
    String studentName,
    String studentPhone,
    int deliveryRoom,
    String deliveryPavilion,
    int deliveryFee,
    int itemsTotal,
    int total,
    PaymentProvider paymentProvider,
    String paymentNumber,
    Instant paidAt,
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
            order.getStudent().getFirstName() + " " + order.getStudent().getLastName(),
            order.getStudent().getPhone(),
            order.getDeliveryRoom(),
            String.valueOf(order.getDeliveryPavilion()),
            order.getDeliveryFee(),
            order.getItemsTotal(),
            order.getTotal(),
            order.getPaymentProvider(),
            order.getPaymentNumber(),
            order.getPaidAt(),
            order.getCreatedAt()
        );
    }
}
