-- 003_create_bids.up.sql

CREATE TABLE IF NOT EXISTS bids (
    id              BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    task_id         BIGINT NOT NULL REFERENCES tasks(id),
    freelancer_id   BIGINT NOT NULL REFERENCES users(id),

    amount          BIGINT NOT NULL CHECK (amount > 0),
    currency        VARCHAR(8) NOT NULL DEFAULT 'CNY',
    duration_days   INTEGER NOT NULL CHECK (duration_days > 0),
    proposal        TEXT NOT NULL,

    status          VARCHAR(16) NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING','ACCEPTED','REJECTED','WITHDRAWN')),
    deposit_amount  BIGINT NOT NULL DEFAULT 0,
    deposit_frozen  BOOLEAN NOT NULL DEFAULT FALSE,

    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at      TIMESTAMPTZ,

    UNIQUE(task_id, freelancer_id)
);

CREATE INDEX idx_bids_task ON bids(task_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_bids_freelancer ON bids(freelancer_id) WHERE deleted_at IS NULL;
