-- Coordonnées de paiement figées au moment de la commande
ALTER TABLE orders
ADD COLUMN payment_number TEXT;

ALTER TABLE orders
ADD CONSTRAINT orders_payment_number_check
CHECK (
    payment_number IS NULL
    OR payment_number ~ '^7[0-9]{8}$'
);
