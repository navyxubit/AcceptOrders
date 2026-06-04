package domain

import "time"

type EscrowStatus string

const (
	EscrowPendingDeposit     EscrowStatus = "PENDING_DEPOSIT"
	EscrowHeld               EscrowStatus = "HELD"
	EscrowPartiallyReleased  EscrowStatus = "PARTIALLY_RELEASED"
	EscrowFullyReleased      EscrowStatus = "FULLY_RELEASED"
	EscrowRefunded           EscrowStatus = "REFUNDED"
	EscrowPartiallyRefunded  EscrowStatus = "PARTIALLY_REFUNDED"
	EscrowDisputeFrozen      EscrowStatus = "DISPUTE_FROZEN"
	EscrowExpired            EscrowStatus = "EXPIRED"
)

type StageStatus string

const (
	StageReleased StageStatus = "released"
	StageHeld     StageStatus = "held"
	StageFrozen   StageStatus = "frozen"
	StagePending  StageStatus = "pending"
)

type Escrow struct {
	ID              int64        `json:"id" db:"id"`
	TaskID          int64        `json:"task_id" db:"task_id"`
	EmployerID      int64        `json:"employer_id" db:"employer_id"`
	FreelancerID    int64        `json:"freelancer_id" db:"freelancer_id"`

	TotalAmount     int64        `json:"total_amount" db:"total_amount"`
	Currency        string       `json:"currency" db:"currency"`
	Commission      int64        `json:"commission" db:"commission"`

	Status          EscrowStatus `json:"status" db:"status"`
	AmountReleased  int64        `json:"amount_released" db:"amount_released"`
	AmountRemaining int64        `json:"amount_remaining" db:"amount_remaining"`

	CreatedAt       time.Time    `json:"created_at" db:"created_at"`
	UpdatedAt       time.Time    `json:"updated_at" db:"updated_at"`
}

type EscrowStage struct {
	ID         int64       `json:"id" db:"id"`
	EscrowID   int64       `json:"escrow_id" db:"escrow_id"`
	Ratio      float64     `json:"ratio" db:"ratio"`
	Label      string      `json:"label" db:"label"`
	Status     StageStatus `json:"status" db:"status"`
	Amount     int64       `json:"amount" db:"amount"`
	ReleasedAt *time.Time  `json:"released_at,omitempty" db:"released_at"`
}

type EscrowRepository interface {
	Create(escrow *Escrow, stages []EscrowStage) error
	FindByTaskID(taskID int64) (*Escrow, []EscrowStage, error)
	ReleaseStage(escrowID int64, stageIndex int, amount int64) error
	Refund(escrowID int64) error
}

// Default4321Stages returns the default 4-stage 40/30/20/10 pattern.
func Default4321Stages(totalAmount int64) []EscrowStage {
	ratios := []struct {
		r     float64
		label string
	}{
		{0.4, "Stage 1"},
		{0.3, "Stage 2"},
		{0.2, "Stage 3"},
		{0.1, "Final"},
	}

	stages := make([]EscrowStage, 4)
	for i, r := range ratios {
		stages[i] = EscrowStage{
			Ratio:  r.r,
			Label:  r.label,
			Status: StagePending,
			Amount: int64(float64(totalAmount) * r.r),
		}
	}
	return stages
}
