-- 002_create_tasks.up.sql

CREATE TABLE IF NOT EXISTS tasks (
    id                    BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    title                 VARCHAR(256) NOT NULL,
    description           TEXT NOT NULL,
    category_id           VARCHAR(16) NOT NULL,
    subcategory_id        VARCHAR(16) NOT NULL,
    order_type            VARCHAR(16) NOT NULL CHECK (order_type IN ('DOMESTIC','INTERNATIONAL')),
    mode                  VARCHAR(16) NOT NULL CHECK (mode IN ('BID','FIXED_PRICE','HOURLY')),
    status                VARCHAR(16) NOT NULL DEFAULT 'PUBLISHED' CHECK (status IN ('DRAFT','PUBLISHED','BIDDING','IN_PROGRESS','DELIVERED','COMPLETED','CANCELLED','DISPUTED')),

    budget                BIGINT NOT NULL CHECK (budget > 0),
    currency              VARCHAR(8) NOT NULL DEFAULT 'CNY',
    release_pattern       VARCHAR(16) NOT NULL DEFAULT '4321' CHECK (release_pattern IN ('4321','5050','full','custom')),

    employer_id           BIGINT NOT NULL REFERENCES users(id),
    freelancer_id         BIGINT,

    bid_count             INTEGER NOT NULL DEFAULT 0,
    required_level        INTEGER NOT NULL DEFAULT 0 CHECK (required_level >= 0 AND required_level <= 9),

    delivery_deadline_days INTEGER NOT NULL DEFAULT 14,
    bidding_deadline       TIMESTAMPTZ,
    acceptance_deadline    TIMESTAMPTZ,

    tags                  TEXT[] DEFAULT '{}',
    requires_nda          BOOLEAN NOT NULL DEFAULT FALSE,

    created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at            TIMESTAMPTZ
);

CREATE INDEX idx_tasks_status ON tasks(status) WHERE deleted_at IS NULL;
CREATE INDEX idx_tasks_category ON tasks(category_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_tasks_employer ON tasks(employer_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_tasks_created ON tasks(created_at DESC) WHERE deleted_at IS NULL;
CREATE INDEX idx_tasks_budget ON tasks(budget) WHERE deleted_at IS NULL;
