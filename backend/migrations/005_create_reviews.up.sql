-- 005_create_reviews.up.sql

CREATE TABLE IF NOT EXISTS reviews (
    id            BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    task_id       BIGINT NOT NULL REFERENCES tasks(id),
    reviewer_id   BIGINT NOT NULL REFERENCES users(id),
    reviewee_id   BIGINT NOT NULL REFERENCES users(id),
    rating        DECIMAL(2,1) NOT NULL CHECK (rating >= 1 AND rating <= 5),
    comment       TEXT NOT NULL DEFAULT '',
    amount        BIGINT NOT NULL DEFAULT 0,
    currency      VARCHAR(8) NOT NULL DEFAULT 'CNY',
    created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(task_id, reviewer_id, reviewee_id)
);

CREATE INDEX idx_reviews_reviewee ON reviews(reviewee_id);
