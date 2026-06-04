package application

import "github.com/acceptorders/backend/internal/domain"

type NotificationService struct {
	repo domain.NotificationRepository
}

func NewNotificationService(repo domain.NotificationRepository) *NotificationService {
	return &NotificationService{repo: repo}
}

func (s *NotificationService) GetNotifications(userID int64) ([]domain.Notification, error) {
	return s.repo.ListByUser(userID, 20)
}

func (s *NotificationService) MarkRead(userID, notifID int64) error {
	return s.repo.MarkRead(notifID, userID)
}

func (s *NotificationService) UnreadCount(userID int64) (int, error) {
	return s.repo.UnreadCount(userID)
}
