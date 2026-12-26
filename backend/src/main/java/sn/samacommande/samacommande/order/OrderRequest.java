package sn.samacommande.samacommande.order;

import java.util.List;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Pattern;
import sn.samacommande.samacommande.courier.PaymentProvider;

public record OrderRequest(
    @NotNull @Min(1) Long tripId,
    @NotNull @Min(1) Long shopId,
    @NotBlank @Pattern(regexp = "[A-Z]") String deliveryPavilion,
    @NotNull @Min(1) Integer deliveryRoom,
    @NotNull PaymentProvider paymentProvider,
    @NotEmpty List<@NotNull @Valid Item> items
) {
    public record Item(
        @NotNull @Min(1) Long productId,
        @NotNull @Min(1) Integer quantity
    ) {}
}
