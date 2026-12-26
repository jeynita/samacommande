
package sn.samacommande.samacommande.product;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/shops/{shopId}/products")
public class ProductController {

    private final ProductRepository products;
    private final ProductService productService;

    public ProductController(
            ProductRepository products,
            ProductService productService) {
        this.products = products;
        this.productService = productService;
    }

    @GetMapping
    public List<ProductResponse> list(@PathVariable Long shopId) {
        return products.findByShopIdAndAvailableTrueOrderByNameAsc(shopId)
                .stream()
                .map(ProductResponse::from)
                .toList();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ProductResponse create(
            @PathVariable Long shopId,
            @Valid @RequestBody ProductRequest request,
            @AuthenticationPrincipal Jwt jwt) {

        return productService.create(
                shopId,
                request,
                jwt.getSubject()
        );
    }
}
