package sn.samacommande.samacommande.product;

public record ProductResponse(
        Long id,
        Long shopId,
        String name,
        int price
) {
    static ProductResponse from(Product product) {
        return new ProductResponse(
                product.getId(),
                product.getShop().getId(),
                product.getName(),
                product.getPrice()
        );
    }
}