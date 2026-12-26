CREATE TABLE photos (
    kind       TEXT        NOT NULL CHECK (kind IN ('shop', 'product')),
    ref_id     BIGINT      NOT NULL,
    data       BYTEA       NOT NULL,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    PRIMARY KEY (kind, ref_id)
);