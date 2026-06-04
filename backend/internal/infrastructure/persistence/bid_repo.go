package persistence

import (
	"database/sql"
	"fmt"

	"github.com/acceptorders/backend/internal/domain"
	"github.com/jmoiron/sqlx"
)

type BidRepository struct {
	db *sqlx.DB
}

func NewBidRepository(db *sqlx.DB) *BidRepository {
	return &BidRepository{db: db}
}

var _ domain.BidRepository = (*BidRepository)(nil)

func (r *BidRepository) Create(bid *domain.Bid) error {
	query := `
		INSERT INTO bids (task_id, freelancer_id, amount, currency, duration_days, proposal, status, deposit_amount, deposit_frozen)
		VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
		RETURNING id, created_at, updated_at
	`
	return r.db.QueryRow(
		query, bid.TaskID, bid.FreelancerID, bid.Amount, bid.Currency,
		bid.DurationDays, bid.Proposal, bid.Status, bid.DepositAmount, bid.DepositFrozen,
	).Scan(&bid.ID, &bid.CreatedAt, &bid.UpdatedAt)
}

func (r *BidRepository) FindByID(id int64) (*domain.Bid, error) {
	b := &domain.Bid{}
	err := r.db.QueryRow(`
		SELECT b.*, u.display_name, u.level, u.credit_score,
		       COALESCE(AVG(rv.rating) FILTER (WHERE rv.reviewee_id = b.freelancer_id), 0) as rating,
		       COUNT(rv.id) FILTER (WHERE rv.reviewee_id = b.freelancer_id) as review_count
		FROM bids b
		JOIN users u ON b.freelancer_id = u.id
		LEFT JOIN reviews rv ON rv.reviewee_id = b.freelancer_id
		WHERE b.id = $1 AND b.deleted_at IS NULL
		GROUP BY b.id, u.display_name, u.level, u.credit_score
	`, id).Scan(
		&b.ID, &b.TaskID, &b.FreelancerID, &b.Amount, &b.Currency,
		&b.DurationDays, &b.Proposal, &b.Status, &b.DepositAmount, &b.DepositFrozen,
		&b.CreatedAt, &b.UpdatedAt, new(sql.NullTime),
		&b.FreelancerName, &b.FreelancerLevel, &b.FreelancerCreditScore,
		&b.FreelancerRating, &b.FreelancerReviewCount,
	)
	if err == sql.ErrNoRows {
		return nil, fmt.Errorf("bid not found")
	}
	return b, err
}

func (r *BidRepository) ListByTask(taskID int64) ([]domain.Bid, error) {
	rows, err := r.db.Queryx(`
		SELECT b.*, u.display_name, u.level, u.credit_score,
		       COALESCE((
		         SELECT AVG(rating) FROM reviews WHERE reviewee_id = b.freelancer_id
		       ), 0) as rating,
		       COALESCE((
		         SELECT COUNT(*) FROM reviews WHERE reviewee_id = b.freelancer_id
		       ), 0) as review_count
		FROM bids b
		JOIN users u ON b.freelancer_id = u.id
		WHERE b.task_id = $1 AND b.deleted_at IS NULL
		ORDER BY b.created_at DESC
	`, taskID)
	if err != nil {
		return nil, fmt.Errorf("list bids: %w", err)
	}
	defer rows.Close()

	var bids []domain.Bid
	for rows.Next() {
		var b domain.Bid
		if err := rows.Scan(
			&b.ID, &b.TaskID, &b.FreelancerID, &b.Amount, &b.Currency,
			&b.DurationDays, &b.Proposal, &b.Status, &b.DepositAmount, &b.DepositFrozen,
			&b.CreatedAt, &b.UpdatedAt, new(sql.NullTime),
			&b.FreelancerName, &b.FreelancerLevel, &b.FreelancerCreditScore,
			&b.FreelancerRating, &b.FreelancerReviewCount,
		); err != nil {
			return nil, fmt.Errorf("scan bid: %w", err)
		}
		bids = append(bids, b)
	}
	return bids, nil
}

func (r *BidRepository) ListByFreelancer(freelancerID int64) ([]domain.Bid, error) {
	rows, err := r.db.Queryx(`
		SELECT b.*, t.title as task_title, u.display_name, u.level, u.credit_score, 0 as rating, 0 as review_count
		FROM bids b
		JOIN tasks t ON b.task_id = t.id
		JOIN users u ON b.freelancer_id = u.id
		WHERE b.freelancer_id = $1 AND b.deleted_at IS NULL
		ORDER BY b.created_at DESC
	`, freelancerID)
	if err != nil {
		return nil, fmt.Errorf("list freelancer bids: %w", err)
	}
	defer rows.Close()

	var bids []domain.Bid
	for rows.Next() {
		var b domain.Bid
		if err := rows.Scan(
			&b.ID, &b.TaskID, &b.FreelancerID, &b.Amount, &b.Currency,
			&b.DurationDays, &b.Proposal, &b.Status, &b.DepositAmount, &b.DepositFrozen,
			&b.CreatedAt, &b.UpdatedAt, new(sql.NullTime),
			new(string), // skip task_title from column 3
			&b.FreelancerName, &b.FreelancerLevel, &b.FreelancerCreditScore,
			new(float64), new(int),
		); err != nil {
			return nil, fmt.Errorf("scan bid: %w", err)
		}
		bids = append(bids, b)
	}

	// Second pass: get task titles
	for i := range bids {
		var title string
		r.db.QueryRow("SELECT title FROM tasks WHERE id = $1", bids[i].TaskID).Scan(&title)
		bids[i].TaskTitle = title
	}

	return bids, nil
}

func (r *BidRepository) UpdateStatus(id int64, status domain.BidStatus) error {
	_, err := r.db.Exec(
		"UPDATE bids SET status = $1, updated_at = NOW() WHERE id = $2",
		string(status), id,
	)
	if err != nil {
		return fmt.Errorf("update bid status: %w", err)
	}
	return nil
}

