package sn.samacommande.samacommande.shop;

public record ShopResponse(Long id, String name, boolean partner) {

    static ShopResponse from(Shop shop) {
        return new ShopResponse(shop.getId(), shop.getName(), shop.isPartner());
    }
}