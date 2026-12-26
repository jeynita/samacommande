package sn.samacommande.samacommande.order;

public record OrderItemResponse(
    Long productId,
    String productName,
    int quantity,
    int subtotal
) {
    public static OrderItemResponse from(OrderItem item) {
        return new OrderItemResponse(
            item.getProduct().getId(),
            item.getProductName(),
            item.getQuantity(),
            item.getUnitPrice() * item.getQuantity()
        );
    }
}
