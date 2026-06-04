-- 001_create_users.up.sql
-- Users table — anchors all user data per docs/18_数据库设计.md

CREATE TABLE IF NOT EXISTS users (
    id            BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    account_type  VARCHAR(16) NOT NULL CHECK (account_type IN ('EMPLOYER','FREELANCER')),
    email         VARCHAR(255) NOT NULL UNIQUE,
    display_name  VARCHAR(128) NOT NULL DEFAULT '',
    password_hash VARCHAR(255) NOT NULL,
    avatar_url    TEXT,
    bio           TEXT,
    location      VARCHAR(255),
    languages     TEXT[] DEFAULT '{}',

    verified      BOOLEAN NOT NULL DEFAULT FALSE,
    level         INTEGER NOT NULL DEFAULT 0 CHECK (level >= 0 AND level <= 9),
    credit_score  INTEGER NOT NULL DEFAULT 60 CHECK (credit_score >= 0 AND credit_score <= 100),

    created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at    TIMESTAMPTZ
);

CREATE INDEX idx_users_email ON users(email) WHERE deleted_at IS NULL;
CREATE INDEX idx_users_account_type ON users(account_type) WHERE deleted_at IS NULL;
