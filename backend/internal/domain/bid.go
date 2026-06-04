package domain

import "time"

type BidStatus string

const (
	BidPending   BidStatus = "PENDING"
	BidAccepted  BidStatus = "ACCEPTED"
	BidRejected  BidStatus = "REJECTED"
	BidWithdrawn BidStatus = "WITHDRAWN"
)

type Bid struct {
	ID                    int64     `json:"id" db:"id"`
	TaskID                int64     `json:"task_id" db:"task_id"`
	TaskTitle             string    `json:"task_title,omitempty" db:"-"`
	FreelancerID          int64     `json:"freelancer_id" db:"freelancer_id"`
	FreelancerName        string    `json:"freelancer_name,omitempty" db:"-"`
	FreelancerLevel       int       `json:"freelancer_level,omitempty" db:"-"`
	FreelancerCreditScore int       `json:"freelancer_credit_score,omitempty" db:"-"`
	FreelancerRating      float64   `json:"freelancer_rating,omitempty" db:"-"`
	FreelancerReviewCount int       `json:"freelancer_review_count,omitempty" db:"-"`

	Amount       int64     `json:"amount" db:"amount"`
	Currency     string    `json:"currency" db:"currency"`
	DurationDays int       `json:"duration_days" db:"duration_days"`
	Proposal     string    `json:"proposal" db:"proposal"`

	Status         BidStatus `json:"status" db:"status"`
	DepositAmount  int64     `json:"deposit_amount" db:"deposit_amount"`
	DepositFrozen  bool      `json:"deposit_frozen" db:"deposit_frozen"`

	CreatedAt time.Time `json:"created_at" db:"created_at"`
	UpdatedAt time.Time `json:"updated_at" db:"updated_at"`
}

type BidRepository interface {
	Create(bid *Bid) error
	FindByID(id int64) (*Bid, error)
	ListByTask(taskID int64) ([]Bid, error)
	ListByFreelancer(freelancerID int64) ([]Bid, error)
	UpdateStatus(id int64, status BidStatus) error
}
