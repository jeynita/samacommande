-- Comptes Mobile Money des livreurs
CREATE TABLE courier_payment_accounts (
    user_id BIGINT NOT NULL,
    payment_provider TEXT NOT NULL,
    payment_number TEXT NOT NULL,

    CONSTRAINT courier_payment_accounts_pk
        PRIMARY KEY (user_id, payment_provider),

    CONSTRAINT courier_payment_accounts_user_fk
        FOREIGN KEY (user_id)
        REFERENCES courier_profiles(user_id)
        ON DELETE CASCADE,

    CONSTRAINT courier_payment_accounts_provider_check
        CHECK (payment_provider IN ('WAVE', 'ORANGE_MONEY')),

    CONSTRAINT courier_payment_accounts_number_check
        CHECK (payment_number ~ '^7[0-9]{8}$')
);

-- Migration des anciens numéros
INSERT INTO courier_payment_accounts (
    user_id,
    payment_provider,
    payment_number
)
SELECT
    user_id,
    payment_provider,
    payment_number
FROM courier_profiles;

-- Moyen de paiement choisi pour chaque commande
ALTER TABLE orders
ADD COLUMN payment_provider TEXT;

ALTER TABLE orders
ADD CONSTRAINT orders_payment_provider_check
CHECK (
    payment_provider IS NULL
    OR payment_provider IN ('WAVE', 'ORANGE_MONEY')
);
