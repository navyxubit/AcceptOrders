-- 004_create_escrow.up.sql

CREATE TABLE IF NOT EXISTS escrows (
    id                BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    task_id           BIGINT NOT NULL UNIQUE REFERENCES tasks(id),
    employer_id       BIGINT NOT NULL REFERENCES users(id),
    freelancer_id     BIGINT NOT NULL REFERENCES users(id),

    total_amount      BIGINT NOT NULL CHECK (total_amount > 0),
    currency          VARCHAR(8) NOT NULL DEFAULT 'CNY',
    commission        BIGINT NOT NULL DEFAULT 0,

    status            VARCHAR(32) NOT NULL DEFAULT 'HELD' CHECK (status IN (
        'PENDING_DEPOSIT','HELD','PARTIALLY_RELEASED','FULLY_RELEASED',
        'REFUNDED','PARTIALLY_REFUNDED','DISPUTE_FROZEN','EXPIRED'
    )),
    amount_released   BIGINT NOT NULL DEFAULT 0,
    amount_remaining  BIGINT NOT NULL DEFAULT 0,

    created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS escrow_stages (
    id          BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    escrow_id   BIGINT NOT NULL REFERENCES escrows(id),
    ratio       DECIMAL(3,2) NOT NULL,
    label       VARCHAR(64) NOT NULL,
    status      VARCHAR(16) NOT NULL DEFAULT 'pending' CHECK (status IN ('released','held','frozen','pending')),
    amount      BIGINT NOT NULL,
    released_at TIMESTAMPTZ
);

CREATE INDEX idx_escrows_task ON escrows(task_id);
CREATE INDEX idx_escrow_stages_escrow ON escrow_stages(escrow_id);
