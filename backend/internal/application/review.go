package application

import (
	"fmt"

	"github.com/acceptorders/backend/internal/domain"
)

type ReviewService struct {
	reviewRepo domain.ReviewRepository
}

func NewReviewService(reviewRepo domain.ReviewRepository) *ReviewService {
	return &ReviewService{reviewRepo: reviewRepo}
}

type CreateReviewInput struct {
	TaskID     int64   `json:"task_id"`
	RevieweeID int64   `json:"reviewee_id"`
	Rating     float64 `json:"rating"`
	Comment    string  `json:"comment"`
	Amount     int64   `json:"amount"`
	Currency   string  `json:"currency"`
}

func (s *ReviewService) CreateReview(reviewerID int64, input CreateReviewInput) (*domain.Review, error) {
	if input.Rating < 1 || input.Rating > 5 {
		return nil, fmt.Errorf("rating must be between 1 and 5")
	}
	if input.Currency == "" {
		input.Currency = "CNY"
	}

	review := &domain.Review{
		TaskID:     input.TaskID,
		ReviewerID: reviewerID,
		RevieweeID: input.RevieweeID,
		Rating:     input.Rating,
		Comment:    input.Comment,
		Amount:     input.Amount,
		Currency:   input.Currency,
	}

	if err := s.reviewRepo.Create(review); err != nil {
		return nil, fmt.Errorf("create review: %w", err)
	}
	return review, nil
}

func (s *ReviewService) GetReviews(userID int64) ([]domain.Review, error) {
	return s.reviewRepo.ListByUser(userID)
}
