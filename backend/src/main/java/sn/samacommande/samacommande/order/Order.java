package sn.samacommande.samacommande.order;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

import jakarta.persistence.*;
import sn.samacommande.samacommande.courier.PaymentProvider;
import sn.samacommande.samacommande.shop.Shop;
import sn.samacommande.samacommande.trip.Trip;
import sn.samacommande.samacommande.user.User;

@Entity
@Table(name = "orders")
public class Order {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "trip_id", nullable = false)
    private Trip trip;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "shop_id", nullable = false)
    private Shop shop;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "student_id", nullable = false)
    private User student;

    @Column(name = "delivery_pavilion", nullable = false)
    private char deliveryPavilion;

    @Column(name = "delivery_room", nullable = false)
    private int deliveryRoom;

    @Column(name = "delivery_fee", nullable = false)
    private int deliveryFee;

    @Column(name = "items_total", nullable = false)
    private int itemsTotal;

    @Column(nullable = false)
    private int total;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private OrderStatus status = OrderStatus.PENDING_PAYMENT;

    @Enumerated(EnumType.STRING)
    @Column(name = "payment_provider")
    private PaymentProvider paymentProvider;

    @Column(name = "payment_number")
    private String paymentNumber;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    @Column(name = "paid_at")
    private Instant paidAt;

    @Column(name = "delivered_at")
    private Instant deliveredAt;

    @OneToMany(mappedBy = "order", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<OrderItem> items = new ArrayList<>();

    protected Order() {}

    public Order(Trip trip, Shop shop, User student,
                 char deliveryPavilion, int deliveryRoom,
                 int deliveryFee, int itemsTotal, int total,
                 PaymentProvider paymentProvider, String paymentNumber) {
        this.trip = trip;
        this.shop = shop;
        this.student = student;
        this.deliveryPavilion = deliveryPavilion;
        this.deliveryRoom = deliveryRoom;
        this.deliveryFee = deliveryFee;
        this.itemsTotal = itemsTotal;
        this.total = total;
        this.paymentProvider = paymentProvider;
        this.paymentNumber = paymentNumber;
        this.status = OrderStatus.PENDING_PAYMENT;
        this.createdAt = Instant.now();
    }

    public void addItem(OrderItem item) {
        items.add(item);
    }

    public void confirmPayment() {
        if (status != OrderStatus.PENDING_PAYMENT) {
            throw new IllegalStateException("Cette commande ne peut pas être confirmée.");
        }
        this.status = OrderStatus.PAID;
        this.paidAt = Instant.now();
    }

    public void cancel() {
        this.status = OrderStatus.CANCELLED;
    }

    public void startDelivery() {
        this.status = OrderStatus.DELIVERING;
    }

    public void markDelivered() {
        this.status = OrderStatus.DELIVERED;
        this.deliveredAt = Instant.now();
    }

    public Long getId() { return id; }
    public Trip getTrip() { return trip; }
    public Shop getShop() { return shop; }
    public User getStudent() { return student; }
    public char getDeliveryPavilion() { return deliveryPavilion; }
    public int getDeliveryRoom() { return deliveryRoom; }
    public int getDeliveryFee() { return deliveryFee; }
    public int getItemsTotal() { return itemsTotal; }
    public int getTotal() { return total; }
    public OrderStatus getStatus() { return status; }
    public PaymentProvider getPaymentProvider() { return paymentProvider; }
    public String getPaymentNumber() { return paymentNumber; }
    public Instant getPaidAt() { return paidAt; }
    public Instant getCreatedAt() { return createdAt; }
    public List<OrderItem> getItems() { return items; }
}
