
package sn.samacommande.samacommande.product;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import sn.samacommande.samacommande.shop.Shop;
import sn.samacommande.samacommande.shop.ShopRepository;
import sn.samacommande.samacommande.user.User;
import sn.samacommande.samacommande.user.UserRepository;

@Service
public class ProductService {

    private final ProductRepository products;
    private final ShopRepository shops;
    private final UserRepository users;

    public ProductService(
            ProductRepository products,
            ShopRepository shops,
            UserRepository users) {
        this.products = products;
        this.shops = shops;
        this.users = users;
    }

    @Transactional
    public ProductResponse create(Long shopId, ProductRequest request, String userId) {

        Long id;
        try {
            id = Long.valueOf(userId);
        } catch (NumberFormatException e) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED);
        }

        User user = users.findById(id)
                .orElseThrow(() ->
                        new ResponseStatusException(HttpStatus.UNAUTHORIZED));

        if (user.isSuspended() || !user.isAdmin()) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Accès réservé aux administrateurs");
        }

        Shop shop = shops.findById(shopId)
                .filter(Shop::isActive)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Boutique introuvable ou inactive"));

        Product product = new Product(
                shop,
                request.name().trim(),
                request.price()
        );

        return ProductResponse.from(products.save(product));
    }
}
