package persistence

import (
	"database/sql"
	"fmt"
	"time"

	"github.com/acceptorders/backend/internal/domain"
	"github.com/jmoiron/sqlx"
)

type EscrowRepository struct {
	db *sqlx.DB
}

func NewEscrowRepository(db *sqlx.DB) *EscrowRepository {
	return &EscrowRepository{db: db}
}

var _ domain.EscrowRepository = (*EscrowRepository)(nil)

func (r *EscrowRepository) Create(escrow *domain.Escrow, stages []domain.EscrowStage) error {
	tx, err := r.db.Beginx()
	if err != nil {
		return fmt.Errorf("begin tx: %w", err)
	}
	defer tx.Rollback()

	err = tx.QueryRow(`
		INSERT INTO escrows (task_id, employer_id, freelancer_id, total_amount, currency, commission, status, amount_released, amount_remaining)
		VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
		RETURNING id, created_at, updated_at
	`, escrow.TaskID, escrow.EmployerID, escrow.FreelancerID,
		escrow.TotalAmount, escrow.Currency, escrow.Commission,
		escrow.Status, escrow.AmountReleased, escrow.AmountRemaining,
	).Scan(&escrow.ID, &escrow.CreatedAt, &escrow.UpdatedAt)
	if err != nil {
		return fmt.Errorf("insert escrow: %w", err)
	}

	for i := range stages {
		stages[i].EscrowID = escrow.ID
		err = tx.QueryRow(`
			INSERT INTO escrow_stages (escrow_id, ratio, label, status, amount)
			VALUES ($1,$2,$3,$4,$5)
			RETURNING id
		`, stages[i].EscrowID, stages[i].Ratio, stages[i].Label, stages[i].Status, stages[i].Amount,
		).Scan(&stages[i].ID)
		if err != nil {
			return fmt.Errorf("insert stage %d: %w", i, err)
		}
	}

	return tx.Commit()
}

func (r *EscrowRepository) FindByTaskID(taskID int64) (*domain.Escrow, []domain.EscrowStage, error) {
	escrow := &domain.Escrow{}
	err := r.db.QueryRow(`
		SELECT id, task_id, employer_id, freelancer_id, total_amount, currency, commission,
		       status, amount_released, amount_remaining, created_at, updated_at
		FROM escrows WHERE task_id = $1
	`, taskID).Scan(
		&escrow.ID, &escrow.TaskID, &escrow.EmployerID, &escrow.FreelancerID,
		&escrow.TotalAmount, &escrow.Currency, &escrow.Commission,
		&escrow.Status, &escrow.AmountReleased, &escrow.AmountRemaining,
		&escrow.CreatedAt, &escrow.UpdatedAt,
	)
	if err == sql.ErrNoRows {
		return nil, nil, fmt.Errorf("escrow not found")
	}
	if err != nil {
		return nil, nil, fmt.Errorf("find escrow: %w", err)
	}

	rows, err := r.db.Queryx(`
		SELECT id, escrow_id, ratio, label, status, amount, released_at
		FROM escrow_stages WHERE escrow_id = $1 ORDER BY id
	`, escrow.ID)
	if err != nil {
		return nil, nil, fmt.Errorf("find stages: %w", err)
	}
	defer rows.Close()

	var stages []domain.EscrowStage
	for rows.Next() {
		var s domain.EscrowStage
		var releasedAt sql.NullTime
		if err := rows.Scan(&s.ID, &s.EscrowID, &s.Ratio, &s.Label, &s.Status, &s.Amount, &releasedAt); err != nil {
			return nil, nil, fmt.Errorf("scan stage: %w", err)
		}
		if releasedAt.Valid {
			s.ReleasedAt = &releasedAt.Time
		}
		stages = append(stages, s)
	}

	return escrow, stages, nil
}

func (r *EscrowRepository) ReleaseStage(escrowID int64, stageIndex int, amount int64) error {
	tx, err := r.db.Beginx()
	if err != nil {
		return fmt.Errorf("begin tx: %w", err)
	}
	defer tx.Rollback()

	// Update stage
	now := time.Now()
	_, err = tx.Exec(`
		UPDATE escrow_stages SET status = 'released', released_at = $1
		WHERE escrow_id = $2 AND id = (SELECT id FROM escrow_stages WHERE escrow_id = $2 ORDER BY id LIMIT 1 OFFSET $3)
	`, now, escrowID, stageIndex)
	if err != nil {
		return fmt.Errorf("update stage: %w", err)
	}

	// Update escrow amounts
	row := tx.QueryRow(`SELECT total_amount - amount_released FROM escrows WHERE id = $1 FOR UPDATE`, escrowID)
	var remaining int64
	if err := row.Scan(&remaining); err != nil {
		return fmt.Errorf("scan escrow: %w", err)
	}

	newRemaining := remaining - amount
	status := string(domain.EscrowPartiallyReleased)
	if newRemaining <= 0 {
		status = string(domain.EscrowFullyReleased)
	}

	_, err = tx.Exec(`
		UPDATE escrows SET status = $1, amount_released = amount_released + $2, amount_remaining = $3, updated_at = NOW()
		WHERE id = $4
	`, status, amount, newRemaining, escrowID)
	if err != nil {
		return fmt.Errorf("update escrow: %w", err)
	}

	return tx.Commit()
}

func (r *EscrowRepository) Refund(escrowID int64) error {
	_, err := r.db.Exec(`
		UPDATE escrows SET status = 'REFUNDED', updated_at = NOW()
		WHERE id = $1 AND status IN ('HELD','PARTIALLY_RELEASED')
	`, escrowID)
	return err
}
