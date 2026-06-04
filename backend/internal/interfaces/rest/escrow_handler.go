package rest

import (
	"net/http"
	"strconv"

	"github.com/acceptorders/backend/internal/application"
	"github.com/acceptorders/backend/internal/domain"
	"github.com/gin-gonic/gin"
)

type EscrowHandler struct {
	escrowService *application.EscrowService
}

func NewEscrowHandler(escrowService *application.EscrowService) *EscrowHandler {
	return &EscrowHandler{escrowService: escrowService}
}

func (h *EscrowHandler) Create(c *gin.Context) {
	employerID := c.GetInt64("user_id")

	var body struct {
		TaskID       int64 `json:"task_id"`
		FreelancerID int64 `json:"freelancer_id"`
	}
	if err := c.ShouldBindJSON(&body); err != nil {
		c.JSON(http.StatusBadRequest, domain.ApiResponse{Code: 1001, Message: "Invalid request"})
		return
	}

	escrow, stages, err := h.escrowService.CreateEscrow(employerID, body.TaskID, body.FreelancerID)
	if err != nil {
		c.JSON(http.StatusBadRequest, domain.ApiResponse{Code: 3001, Message: err.Error()})
		return
	}

	c.JSON(http.StatusCreated, domain.ApiResponse{
		Code:    0,
		Message: "success",
		Data:    gin.H{"escrow": escrow, "stages": stages},
	})
}

func (h *EscrowHandler) Get(c *gin.Context) {
	taskID, err := strconv.ParseInt(c.Param("taskId"), 10, 64)
	if err != nil {
		c.JSON(http.StatusBadRequest, domain.ApiResponse{Code: 1001, Message: "Invalid task ID"})
		return
	}

	escrow, stages, err := h.escrowService.GetEscrow(taskID)
	if err != nil {
		c.JSON(http.StatusNotFound, domain.ApiResponse{Code: 4001, Message: err.Error()})
		return
	}

	c.JSON(http.StatusOK, domain.ApiResponse{
		Code:    0,
		Message: "success",
		Data:    gin.H{"escrow": escrow, "stages": stages},
	})
}

func (h *EscrowHandler) Release(c *gin.Context) {
	employerID := c.GetInt64("user_id")
	escrowID, err := strconv.ParseInt(c.Param("id"), 10, 64)
	if err != nil {
		c.JSON(http.StatusBadRequest, domain.ApiResponse{Code: 1001, Message: "Invalid escrow ID"})
		return
	}

	var body struct {
		StageIndex int `json:"stage_index"`
	}
	if err := c.ShouldBindJSON(&body); err != nil {
		c.JSON(http.StatusBadRequest, domain.ApiResponse{Code: 1001, Message: "Invalid request"})
		return
	}

	if err := h.escrowService.ReleaseStage(employerID, escrowID, body.StageIndex); err != nil {
		c.JSON(http.StatusBadRequest, domain.ApiResponse{Code: 3001, Message: err.Error()})
		return
	}

	c.JSON(http.StatusOK, domain.ApiResponse{Code: 0, Message: "Stage released"})
}

func (h *EscrowHandler) Refund(c *gin.Context) {
	employerID := c.GetInt64("user_id")
	escrowID, err := strconv.ParseInt(c.Param("id"), 10, 64)
	if err != nil {
		c.JSON(http.StatusBadRequest, domain.ApiResponse{Code: 1001, Message: "Invalid escrow ID"})
		return
	}

	if err := h.escrowService.Refund(employerID, escrowID); err != nil {
		c.JSON(http.StatusBadRequest, domain.ApiResponse{Code: 3001, Message: err.Error()})
		return
	}

	c.JSON(http.StatusOK, domain.ApiResponse{Code: 0, Message: "Refunded"})
}
