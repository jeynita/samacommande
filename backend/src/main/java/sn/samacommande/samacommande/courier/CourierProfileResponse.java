package sn.samacommande.samacommande.courier;

import java.util.List;

public record CourierProfileResponse(
    Long userId,
    String firstName,
    String lastName,
    List<CourierPaymentAccountResponse> paymentAccounts,
    int defaultFee,
    CourierProfileStatus status
) {
    public static CourierProfileResponse from(
            CourierProfile profile,
            List<CourierPaymentAccount> accounts) {
        return new CourierProfileResponse(
            profile.getUserId(),
            profile.getUser().getFirstName(),
            profile.getUser().getLastName(),
            accounts.stream()
                .map(CourierPaymentAccountResponse::from)
                .toList(),
            profile.getDefaultFee(),
            profile.getStatus()
        );
    }
}
