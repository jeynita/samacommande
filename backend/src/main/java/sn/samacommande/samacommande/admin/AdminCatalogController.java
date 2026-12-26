package sn.samacommande.samacommande.admin;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import org.springframework.dao.DuplicateKeyException;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

// Gestion des boutiques et produits. On masque au lieu de supprimer :
// les anciennes commandes restent intactes.
@RestController
@RequestMapping("/api/admin")
public class AdminCatalogController {

    private final JdbcTemplate jdbc;

    public AdminCatalogController(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    public record ShopForm(String name, Boolean active) {}

    public record ProductForm(String name, Integer price, Boolean available) {}

    @GetMapping("/catalog")
    public List<Map<String, Object>> catalog(@AuthenticationPrincipal Jwt jwt) {
        requireAdmin(jwt);
        Map<Object, List<Map<String, Object>>> byShop = new LinkedHashMap<>();
        for (var product : jdbc.queryForList(
                "SELECT id, shop_id, name, price, is_available AS available FROM products ORDER BY name")) {
            byShop.computeIfAbsent(product.get("shop_id"), key -> new ArrayList<>()).add(product);
        }
        var shops = jdbc.queryForList("SELECT id, name, is_active AS active FROM shops ORDER BY name");
        for (var shop : shops) {
            shop.put("products", byShop.getOrDefault(shop.get("id"), List.of()));
        }
        return shops;
    }

    @PostMapping("/shops")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void addShop(@AuthenticationPrincipal Jwt jwt, @RequestBody ShopForm form) {
        requireAdmin(jwt);
        String name = clean(form.name());
        saveShop(() -> jdbc.update("INSERT INTO shops (name) VALUES (?)", name));
    }

    @PutMapping("/shops/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void editShop(@AuthenticationPrincipal Jwt jwt, @PathVariable long id,
                         @RequestBody ShopForm form) {
        requireAdmin(jwt);
        String name = clean(form.name());
        boolean active = !Boolean.FALSE.equals(form.active());
        saveShop(() -> jdbc.update("UPDATE shops SET name = ?, is_active = ? WHERE id = ?",
                name, active, id));
    }

    @PostMapping("/shops/{shopId}/products")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void addProduct(@AuthenticationPrincipal Jwt jwt, @PathVariable long shopId,
                           @RequestBody ProductForm form) {
        requireAdmin(jwt);
        int added = jdbc.update("INSERT INTO products (shop_id, name, price) "
                + "SELECT id, ?, ? FROM shops WHERE id = ?", clean(form.name()), price(form), shopId);
        found(added);
    }

    @PutMapping("/products/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void editProduct(@AuthenticationPrincipal Jwt jwt, @PathVariable long id,
                            @RequestBody ProductForm form) {
        requireAdmin(jwt);
        found(jdbc.update("UPDATE products SET name = ?, price = ?, is_available = ? WHERE id = ?",
                clean(form.name()), price(form), !Boolean.FALSE.equals(form.available()), id));
    }

    private void saveShop(java.util.function.IntSupplier update) {
        try {
            found(update.getAsInt());
        } catch (DuplicateKeyException e) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Ce nom existe deja.");
        }
    }

    private static void found(int rows) {
        if (rows == 0) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Introuvable.");
        }
    }

    private static String clean(String name) {
        String value = name == null ? "" : name.trim();
        if (value.isEmpty() || value.length() > 60) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Nom vide ou trop long.");
        }
        return value;
    }

    private static int price(ProductForm form) {
        if (form.price() == null || form.price() < 0 || form.price() > 100_000) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Prix invalide.");
        }
        return form.price();
    }

    private void requireAdmin(Jwt jwt) {
        Integer admin = jdbc.queryForObject(
                "SELECT count(*) FROM users WHERE id = ? AND is_admin AND NOT is_suspended",
                Integer.class, Long.valueOf(jwt.getSubject()));
        if (admin == null || admin == 0) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Reserve a l'administrateur.");
        }
    }
}
