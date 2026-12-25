package sn.samacommande.samacommande.trip;

import java.time.Instant;
import java.util.List;
import jakarta.validation.constraints.Future;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;

public record TripRequest(
    @NotNull @Future Instant departsAt,
    @NotNull @Future Instant closesAt,
    @Min(1) Integer maxOrders,
    @NotEmpty List<@NotNull Long> shopIds
) {}