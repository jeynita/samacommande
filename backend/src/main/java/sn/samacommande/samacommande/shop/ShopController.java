package sn.samacommande.samacommande.shop;

import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/shops")
public class ShopController {

    private final ShopRepository shops;

    public ShopController(ShopRepository shops) {
        this.shops = shops;
    }

    @GetMapping
    public List<ShopResponse> list() {
        return shops.findByActiveTrueOrderByNameAsc().stream()
                .map(ShopResponse::from)
                .toList();
    }
}