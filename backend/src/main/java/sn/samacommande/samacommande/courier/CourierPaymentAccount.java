package sn.samacommande.samacommande.courier;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.IdClass;
import jakarta.persistence.Table;

@Entity
@Table(name = "courier_payment_accounts")
@IdClass(CourierPaymentAccountId.class)
public class CourierPaymentAccount {

    @Id
    @Column(name = "user_id", nullable = false)
    private Long userId;

    @Id
    @Enumerated(EnumType.STRING)
    @Column(name = "payment_provider", nullable = false)
    private PaymentProvider paymentProvider;

    @Column(name = "payment_number", nullable = false)
    private String paymentNumber;

    protected CourierPaymentAccount() {}

    public CourierPaymentAccount(
            Long userId,
            PaymentProvider paymentProvider,
            String paymentNumber) {
        this.userId = userId;
        this.paymentProvider = paymentProvider;
        this.paymentNumber = paymentNumber;
    }

    public Long getUserId() { return userId; }
    public PaymentProvider getPaymentProvider() { return paymentProvider; }
    public String getPaymentNumber() { return paymentNumber; }

    public void updateNumber(String paymentNumber) {
        this.paymentNumber = paymentNumber;
    }
}
