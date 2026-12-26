package sn.samacommande.samacommande.trip;

import java.time.Instant;
import java.util.LinkedHashSet;
import java.util.Set;

import jakarta.persistence.*;
import sn.samacommande.samacommande.courier.CourierProfile;
import sn.samacommande.samacommande.shop.Shop;

@Entity
@Table(name = "trips")
public class Trip {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "courier_id", nullable = false)
    private CourierProfile courier;

    @Column(name = "departs_at", nullable = false)
    private Instant departsAt;

    @Column(name = "closes_at", nullable = false)
    private Instant closesAt;

    @Column(name = "max_orders")
    private Integer maxOrders;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private TripStatus status = TripStatus.OPEN;

    @ManyToMany
    @JoinTable(
        name = "trip_shops",
        joinColumns = @JoinColumn(name = "trip_id"),
        inverseJoinColumns = @JoinColumn(name = "shop_id")
    )
    private Set<Shop> shops = new LinkedHashSet<>();

    protected Trip() {}

    public Trip(CourierProfile courier, Instant departsAt,
                Instant closesAt, Integer maxOrders, Set<Shop> shops) {
        this.courier = courier;
        this.departsAt = departsAt;
        this.closesAt = closesAt;
        this.maxOrders = maxOrders;
        this.shops = new LinkedHashSet<>(shops);
    }

    public void close() { this.status = TripStatus.CLOSED; }
    public Long getId() { return id; }
    public CourierProfile getCourier() { return courier; }
    public Instant getDepartsAt() { return departsAt; }
    public Instant getClosesAt() { return closesAt; }
    public Integer getMaxOrders() { return maxOrders; }
    public TripStatus getStatus() { return status; }
    public Set<Shop> getShops() { return shops; }
}