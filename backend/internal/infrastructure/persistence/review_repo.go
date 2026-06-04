package persistence

import (
	"fmt"

	"github.com/acceptorders/backend/internal/domain"
	"github.com/jmoiron/sqlx"
)

type ReviewRepository struct {
	db *sqlx.DB
}

func NewReviewRepository(db *sqlx.DB) *ReviewRepository {
	return &ReviewRepository{db: db}
}

var _ domain.ReviewRepository = (*ReviewRepository)(nil)

func (r *ReviewRepository) Create(review *domain.Review) error {
	query := `
		INSERT INTO reviews (task_id, reviewer_id, reviewee_id, rating, comment, amount, currency)
		VALUES ($1,$2,$3,$4,$5,$6,$7)
		RETURNING id, created_at
	`
	return r.db.QueryRow(
		query, review.TaskID, review.ReviewerID, review.RevieweeID,
		review.Rating, review.Comment, review.Amount, review.Currency,
	).Scan(&review.ID, &review.CreatedAt)
}

func (r *ReviewRepository) ListByUser(userID int64) ([]domain.Review, error) {
	rows, err := r.db.Queryx(`
		SELECT rv.*, t.title as task_title, u.display_name as reviewer_name
		FROM reviews rv
		JOIN tasks t ON rv.task_id = t.id
		JOIN users u ON rv.reviewer_id = u.id
		WHERE rv.reviewee_id = $1
		ORDER BY rv.created_at DESC
	`, userID)
	if err != nil {
		return nil, fmt.Errorf("list reviews: %w", err)
	}
	defer rows.Close()

	var reviews []domain.Review
	for rows.Next() {
		var rv domain.Review
		if err := rows.Scan(
			&rv.ID, &rv.TaskID, &rv.ReviewerID, &rv.RevieweeID,
			&rv.Rating, &rv.Comment, &rv.Amount, &rv.Currency, &rv.CreatedAt,
			&rv.TaskTitle, &rv.ReviewerName,
		); err != nil {
			return nil, fmt.Errorf("scan review: %w", err)
		}
		reviews = append(reviews, rv)
	}
	return reviews, nil
}
