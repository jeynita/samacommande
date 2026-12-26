
package sn.samacommande.samacommande.product;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import sn.samacommande.samacommande.shop.Shop;

@Entity
@Table(name = "products")
public class Product {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "shop_id", nullable = false)
    private Shop shop;

    @Column(nullable = false, columnDefinition = "text")
    private String name;

    @Column(nullable = false)
    private int price;

    @Column(name = "is_available", nullable = false)
    private boolean available;

    protected Product() {
        // requis par JPA
    }

    public Product(Shop shop, String name, int price) {
        this.shop = shop;
        this.name = name;
        this.price = price;
        this.available = true;
    }

    public Long getId() { return id; }
    public Shop getShop() { return shop; }
    public String getName() { return name; }
    public int getPrice() { return price; }
    public boolean isAvailable() { return available; }
}
