package sn.samacommande.samacommande.courier;

import java.io.Serializable;
import java.util.Objects;

public class CourierPaymentAccountId implements Serializable {

    private Long userId;
    private PaymentProvider paymentProvider;

    public CourierPaymentAccountId() {}

    public CourierPaymentAccountId(Long userId, PaymentProvider paymentProvider) {
        this.userId = userId;
        this.paymentProvider = paymentProvider;
    }

    @Override
    public boolean equals(Object other) {
        if (this == other) return true;
        if (!(other instanceof CourierPaymentAccountId that)) return false;
        return Objects.equals(userId, that.userId)
            && paymentProvider == that.paymentProvider;
    }

    @Override
    public int hashCode() {
        return Objects.hash(userId, paymentProvider);
    }
}
