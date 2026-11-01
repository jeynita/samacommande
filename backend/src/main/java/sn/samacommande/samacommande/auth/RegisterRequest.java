package sn.samacommande.samacommande.auth;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record RegisterRequest(
        @NotBlank @Size(max = 100) String firstName,
        @NotBlank @Size(max = 100) String lastName,
        @NotBlank @Pattern(regexp = "^7[0-9]{8}$", message = "Numéro invalide : 9 chiffres, commence par 7") String phone,
        @NotBlank @Pattern(regexp = "^[0-9]{4}$", message = "Le PIN doit contenir 4 chiffres") String pin,
        @NotBlank @Pattern(regexp = "^[A-Z]$", message = "Pavillon : une lettre majuscule") String pavilion,
        @Min(1) int roomNumber) {

    // Ne jamais afficher le PIN dans les logs
    @Override
    public String toString() {
        return "RegisterRequest[phone=" + phone + "]";
    }
}