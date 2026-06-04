package domain

import "time"

type NotificationType string

const (
	NotifBidReceived    NotificationType = "BID_RECEIVED"
	NotifBidAccepted    NotificationType = "BID_ACCEPTED"
	NotifBidRejected    NotificationType = "BID_REJECTED"
	NotifEscrowReleased NotificationType = "ESCROW_RELEASED"
	NotifTaskCompleted  NotificationType = "TASK_COMPLETED"
	NotifReviewReceived NotificationType = "REVIEW_RECEIVED"
	NotifMessageReceived NotificationType = "MESSAGE_RECEIVED"
	NotifSystem         NotificationType = "SYSTEM"
)

type Notification struct {
	ID        int64            `json:"id" db:"id"`
	UserID    int64            `json:"user_id" db:"user_id"`
	Type      NotificationType `json:"type" db:"type"`
	Title     string           `json:"title" db:"title"`
	Body      string           `json:"body" db:"body"`
	Read      bool             `json:"read" db:"read"`
	Metadata  map[string]string `json:"metadata,omitempty" db:"-"`
	CreatedAt time.Time        `json:"created_at" db:"created_at"`
}

type NotificationRepository interface {
	Create(notif *Notification) error
	ListByUser(userID int64, limit int) ([]Notification, error)
	MarkRead(id int64, userID int64) error
	UnreadCount(userID int64) (int, error)
}
