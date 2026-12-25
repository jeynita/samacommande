package sn.samacommande.samacommande.courier;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.MapsId;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;
import sn.samacommande.samacommande.user.User;

@Entity
@Table(name = "courier_profiles")
public class CourierProfile {

    @Id
    private Long userId;

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @MapsId
    @JoinColumn(name = "user_id")
    private User user;

    @Column(name = "payment_number", nullable = false)
    private String paymentNumber;

    @Enumerated(EnumType.STRING)
    @Column(name = "payment_provider", nullable = false)
    private PaymentProvider paymentProvider;

    @Column(name = "default_fee", nullable = false)
    private int defaultFee;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private CourierProfileStatus status = CourierProfileStatus.PENDING;

    protected CourierProfile() {}

    public CourierProfile(User user, String paymentNumber,
            PaymentProvider paymentProvider, int defaultFee) {
        this.user = user;
        this.paymentNumber = paymentNumber;
        this.paymentProvider = paymentProvider;
        this.defaultFee = defaultFee;
    }

    public Long getUserId() { return userId; }
    public User getUser() { return user; }
    public String getPaymentNumber() { return paymentNumber; }
    public PaymentProvider getPaymentProvider() { return paymentProvider; }
    public int getDefaultFee() { return defaultFee; }
    public CourierProfileStatus getStatus() { return status; }

    public void approve() {
        this.status = CourierProfileStatus.APPROVED;
    }

    public void reject() {
        this.status = CourierProfileStatus.REJECTED;
    }
}
