package persistence

import (
	"encoding/json"
	"fmt"

	"github.com/acceptorders/backend/internal/domain"
	"github.com/jmoiron/sqlx"
)

type NotificationRepository struct {
	db *sqlx.DB
}

func NewNotificationRepository(db *sqlx.DB) *NotificationRepository {
	return &NotificationRepository{db: db}
}

func (r *NotificationRepository) Create(n *domain.Notification) error {
	metaJSON, _ := json.Marshal(n.Metadata)
	return r.db.QueryRow(`
		INSERT INTO notifications (user_id, type, title, body, metadata)
		VALUES ($1,$2,$3,$4,$5)
		RETURNING id, created_at
	`, n.UserID, n.Type, n.Title, n.Body, metaJSON).Scan(&n.ID, &n.CreatedAt)
}

func (r *NotificationRepository) ListByUser(userID int64, limit int) ([]domain.Notification, error) {
	if limit < 1 {
		limit = 20
	}
	rows, err := r.db.Queryx(`
		SELECT id, user_id, type, title, body, read, metadata, created_at
		FROM notifications WHERE user_id = $1
		ORDER BY created_at DESC LIMIT $2
	`, userID, limit)
	if err != nil {
		return nil, fmt.Errorf("list notifications: %w", err)
	}
	defer rows.Close()

	var notifs []domain.Notification
	for rows.Next() {
		var n domain.Notification
		var metaBytes []byte
		if err := rows.Scan(&n.ID, &n.UserID, &n.Type, &n.Title, &n.Body, &n.Read, &metaBytes, &n.CreatedAt); err != nil {
			return nil, err
		}
		if len(metaBytes) > 0 {
			json.Unmarshal(metaBytes, &n.Metadata)
		}
		notifs = append(notifs, n)
	}
	return notifs, nil
}

func (r *NotificationRepository) MarkRead(id int64, userID int64) error {
	_, err := r.db.Exec("UPDATE notifications SET read = TRUE WHERE id = $1 AND user_id = $2", id, userID)
	return err
}

func (r *NotificationRepository) UnreadCount(userID int64) (int, error) {
	var count int
	err := r.db.QueryRow("SELECT COUNT(*) FROM notifications WHERE user_id = $1 AND NOT read", userID).Scan(&count)
	return count, err
}
