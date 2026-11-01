package sn.samacommande.samacommande.auth;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

public record LoginRequest(
        @NotBlank @Pattern(regexp = "^7[0-9]{8}$") String phone,
        @NotBlank @Pattern(regexp = "^[0-9]{4}$") String pin) {

    @Override
    public String toString() {
        return "LoginRequest[phone=" + phone + "]";
    }
}