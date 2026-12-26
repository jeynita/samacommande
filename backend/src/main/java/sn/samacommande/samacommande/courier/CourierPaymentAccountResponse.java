package sn.samacommande.samacommande.courier;

public record CourierPaymentAccountResponse(
    PaymentProvider paymentProvider,
    String paymentNumber
) {
    public static CourierPaymentAccountResponse from(CourierPaymentAccount account) {
        return new CourierPaymentAccountResponse(
            account.getPaymentProvider(),
            account.getPaymentNumber()
        );
    }
}
