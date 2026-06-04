package domain

import "time"

type Review struct {
	ID           int64     `json:"id" db:"id"`
	TaskID       int64     `json:"task_id" db:"task_id"`
	TaskTitle    string    `json:"task_title,omitempty" db:"-"`
	ReviewerID   int64     `json:"reviewer_id" db:"reviewer_id"`
	ReviewerName string    `json:"reviewer_name,omitempty" db:"-"`
	RevieweeID   int64     `json:"reviewee_id" db:"reviewee_id"`
	Rating       float64   `json:"rating" db:"rating"`
	Comment      string    `json:"comment" db:"comment"`
	Amount       int64     `json:"amount" db:"amount"`
	Currency     string    `json:"currency" db:"currency"`
	CreatedAt    time.Time `json:"created_at" db:"created_at"`
}

type ReviewRepository interface {
	Create(review *Review) error
	ListByUser(userID int64) ([]Review, error)
}
