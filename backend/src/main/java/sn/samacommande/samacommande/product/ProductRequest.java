package sn.samacommande.samacommande.product;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.PositiveOrZero;

public record ProductRequest(

        @NotBlank(message = "Le nom du produit est obligatoire")
        String name,

        @PositiveOrZero(message = "Le prix doit être positif ou nul")
        int price

) {
}