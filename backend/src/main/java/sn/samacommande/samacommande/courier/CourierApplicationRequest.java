package sn.samacommande.samacommande.courier;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;

public record CourierApplicationRequest(
    @NotBlank
    @Pattern(regexp = "^7[0-9]{8}$")
    String waveNumber,

    @NotBlank
    @Pattern(regexp = "^7[0-9]{8}$")
    String orangeMoneyNumber,

    @NotNull
    @Min(150)
    @Max(200)
    Integer defaultFee
) {}
