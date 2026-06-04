package rest

import (
	"net/http"
	"strconv"

	"github.com/acceptorders/backend/internal/application"
	"github.com/acceptorders/backend/internal/domain"
	"github.com/gin-gonic/gin"
)

type NotificationHandler struct {
	svc *application.NotificationService
}

func NewNotificationHandler(svc *application.NotificationService) *NotificationHandler {
	return &NotificationHandler{svc: svc}
}

func (h *NotificationHandler) List(c *gin.Context) {
	userID := c.GetInt64("user_id")
	notifs, err := h.svc.GetNotifications(userID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, domain.ApiResponse{Code: 5000, Message: err.Error()})
		return
	}
	c.JSON(http.StatusOK, domain.ApiResponse{Code: 0, Message: "success", Data: notifs})
}

func (h *NotificationHandler) MarkRead(c *gin.Context) {
	userID := c.GetInt64("user_id")
	id, _ := strconv.ParseInt(c.Param("id"), 10, 64)
	if err := h.svc.MarkRead(userID, id); err != nil {
		c.JSON(http.StatusInternalServerError, domain.ApiResponse{Code: 5000, Message: err.Error()})
		return
	}
	c.JSON(http.StatusOK, domain.ApiResponse{Code: 0, Message: "marked read"})
}

func (h *NotificationHandler) UnreadCount(c *gin.Context) {
	userID := c.GetInt64("user_id")
	count, _ := h.svc.UnreadCount(userID)
	c.JSON(http.StatusOK, domain.ApiResponse{Code: 0, Message: "success", Data: gin.H{"count": count}})
}
