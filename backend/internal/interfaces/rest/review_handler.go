package rest

import (
	"net/http"
	"strconv"

	"github.com/acceptorders/backend/internal/application"
	"github.com/acceptorders/backend/internal/domain"
	"github.com/gin-gonic/gin"
)

type ReviewHandler struct {
	reviewService *application.ReviewService
}

func NewReviewHandler(reviewService *application.ReviewService) *ReviewHandler {
	return &ReviewHandler{reviewService: reviewService}
}

func (h *ReviewHandler) Create(c *gin.Context) {
	reviewerID := c.GetInt64("user_id")

	var input application.CreateReviewInput
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, domain.ApiResponse{Code: 1001, Message: "Invalid request"})
		return
	}

	review, err := h.reviewService.CreateReview(reviewerID, input)
	if err != nil {
		c.JSON(http.StatusBadRequest, domain.ApiResponse{Code: 3001, Message: err.Error()})
		return
	}

	c.JSON(http.StatusCreated, domain.ApiResponse{Code: 0, Message: "success", Data: review})
}

func (h *ReviewHandler) ListByUser(c *gin.Context) {
	userID, err := strconv.ParseInt(c.Param("userId"), 10, 64)
	if err != nil {
		c.JSON(http.StatusBadRequest, domain.ApiResponse{Code: 1001, Message: "Invalid user ID"})
		return
	}

	reviews, err := h.reviewService.GetReviews(userID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, domain.ApiResponse{Code: 5000, Message: err.Error()})
		return
	}

	c.JSON(http.StatusOK, domain.ApiResponse{Code: 0, Message: "success", Data: reviews})
}
