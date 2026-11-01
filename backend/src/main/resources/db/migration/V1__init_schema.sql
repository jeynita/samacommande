-- SamaCommande : schéma initial (PostgreSQL)
-- Montants en FCFA, entiers (pas de centimes).
-- Statuts stockés en texte avec contrainte CHECK (compatible @Enumerated(EnumType.STRING) en JPA).

-- ============================================================
-- Utilisateurs
-- ============================================================
CREATE TABLE users (
    id            BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    first_name    TEXT        NOT NULL,
    last_name     TEXT        NOT NULL,
    phone         TEXT        NOT NULL UNIQUE,          -- identifiant de connexion
    pin_hash      TEXT        NOT NULL,                 -- PIN haché, jamais en clair
    pavilion      CHAR(1)     NOT NULL CHECK (pavilion ~ '^[A-Z]$'),
    room_number   INTEGER     NOT NULL CHECK (room_number > 0),   -- affiché « 68G » = room_number + pavilion
    is_courier    BOOLEAN     NOT NULL DEFAULT FALSE,
    is_admin      BOOLEAN     NOT NULL DEFAULT FALSE,
    is_suspended  BOOLEAN     NOT NULL DEFAULT FALSE,
    created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE courier_profiles (
    user_id           BIGINT  PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    payment_number    TEXT    NOT NULL,                 -- numéro Wave / Orange Money
    payment_provider  TEXT    NOT NULL CHECK (payment_provider IN ('WAVE', 'ORANGE_MONEY')),
    default_fee       INTEGER NOT NULL CHECK (default_fee IN (150, 200))
);

-- ============================================================
-- Boutiques et catalogue (gérés par l'admin)
-- ============================================================
CREATE TABLE shops (
    id             BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name           TEXT    NOT NULL UNIQUE,
    is_partner     BOOLEAN NOT NULL DEFAULT FALSE,      -- joignable pour « Envoyer à la boutique »
    contact_phone  TEXT,
    is_active      BOOLEAN NOT NULL DEFAULT TRUE
);

-- Une ligne par jour ouvrable. Si closes_at < opens_at, la boutique ferme après minuit.
CREATE TABLE shop_hours (
    shop_id      BIGINT   NOT NULL REFERENCES shops(id) ON DELETE CASCADE,
    day_of_week  SMALLINT NOT NULL CHECK (day_of_week BETWEEN 1 AND 7),   -- 1 = lundi ... 7 = dimanche
    opens_at     TIME     NOT NULL,
    closes_at    TIME     NOT NULL,
    PRIMARY KEY (shop_id, day_of_week)
);

CREATE TABLE products (
    id            BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    shop_id       BIGINT  NOT NULL REFERENCES shops(id) ON DELETE CASCADE,
    name          TEXT    NOT NULL,
    price         INTEGER NOT NULL CHECK (price >= 0),
    is_available  BOOLEAN NOT NULL DEFAULT TRUE
);

-- ============================================================
-- Trajets
-- ============================================================
CREATE TABLE trips (
    id          BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    courier_id  BIGINT      NOT NULL REFERENCES courier_profiles(user_id),
    departs_at  TIMESTAMPTZ NOT NULL,
    closes_at   TIMESTAMPTZ NOT NULL,                   -- le statut Ouvert/Fermé se calcule à partir de cette heure
    max_orders  INTEGER CHECK (max_orders IS NULL OR max_orders > 0),
    status      TEXT        NOT NULL DEFAULT 'OPEN'
                CHECK (status IN ('OPEN', 'CLOSED', 'BUYING', 'DELIVERING', 'DONE', 'CANCELLED')),
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
    CHECK (closes_at <= departs_at)
);

-- Boutiques visitées pendant un trajet (plusieurs possibles)
CREATE TABLE trip_shops (
    trip_id  BIGINT NOT NULL REFERENCES trips(id) ON DELETE CASCADE,
    shop_id  BIGINT NOT NULL REFERENCES shops(id),
    PRIMARY KEY (trip_id, shop_id)
);

-- ============================================================
-- Commandes
-- ============================================================
CREATE TABLE orders (
    id                  BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    trip_id             BIGINT      NOT NULL,
    shop_id             BIGINT      NOT NULL,
    student_id          BIGINT      NOT NULL REFERENCES users(id),
    -- Copie de la chambre au moment de la commande (permet « Autre chambre »)
    delivery_pavilion   CHAR(1)     NOT NULL CHECK (delivery_pavilion ~ '^[A-Z]$'),
    delivery_room       INTEGER     NOT NULL CHECK (delivery_room > 0),
    delivery_fee        INTEGER     NOT NULL CHECK (delivery_fee >= 0),   -- frais du livreur au moment de la commande
    items_total         INTEGER     NOT NULL CHECK (items_total >= 0),
    total               INTEGER     NOT NULL,
    status              TEXT        NOT NULL DEFAULT 'PENDING_PAYMENT'
                        CHECK (status IN ('PENDING_PAYMENT', 'PAID', 'DELIVERING', 'DELIVERED', 'CANCELLED')),
    created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
    paid_at             TIMESTAMPTZ,
    delivered_at        TIMESTAMPTZ,
    CHECK (total = items_total + delivery_fee),
    -- Règle « une commande = une boutique du trajet » appliquée par la base
    FOREIGN KEY (trip_id, shop_id) REFERENCES trip_shops(trip_id, shop_id)
);

CREATE TABLE order_items (
    id              BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    order_id        BIGINT  NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    product_id      BIGINT  NOT NULL REFERENCES products(id),
    product_name    TEXT    NOT NULL,                   -- copie du nom au moment de la commande
    unit_price      INTEGER NOT NULL CHECK (unit_price >= 0),   -- copie du prix au moment de la commande
    quantity        INTEGER NOT NULL CHECK (quantity > 0),
    is_unavailable  BOOLEAN NOT NULL DEFAULT FALSE      -- bouton « Indisponible » du livreur
);

-- ============================================================
-- Demandes (secours quand aucun trajet ne convient)
-- ============================================================
CREATE TABLE requests (
    id                   BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    student_id           BIGINT      NOT NULL REFERENCES users(id),
    shop_id              BIGINT      NOT NULL REFERENCES shops(id),
    status               TEXT        NOT NULL DEFAULT 'OPEN'
                         CHECK (status IN ('OPEN', 'ANSWERED', 'CANCELLED')),
    answered_by_trip_id  BIGINT REFERENCES trips(id),
    created_at           TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================================
-- Notifications push
-- ============================================================
CREATE TABLE push_subscriptions (
    id          BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id     BIGINT      NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    endpoint    TEXT        NOT NULL UNIQUE,
    p256dh      TEXT        NOT NULL,
    auth        TEXT        NOT NULL,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================================
-- Index
-- ============================================================
CREATE INDEX idx_trips_status_closes   ON trips (status, closes_at);
CREATE INDEX idx_trips_courier         ON trips (courier_id);
CREATE INDEX idx_orders_trip           ON orders (trip_id);
CREATE INDEX idx_orders_student        ON orders (student_id);
CREATE INDEX idx_order_items_order     ON order_items (order_id);
CREATE INDEX idx_products_shop         ON products (shop_id);
CREATE INDEX idx_requests_open         ON requests (status, created_at);
CREATE INDEX idx_push_user             ON push_subscriptions (user_id);

-- ============================================================
-- Données de départ : les boutiques du campus
-- (catalogues et horaires à saisir ensuite par l'admin)
-- ============================================================
INSERT INTO shops (name) VALUES
    ('Chez Mo'),
    ('Pa Lakh'),
    ('Mere Lakh'),
    ('Mere Ngone'),
    ('Ta Fatou');
