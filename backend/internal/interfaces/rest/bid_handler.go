package rest

import (
	"net/http"
	"strconv"

	"github.com/acceptorders/backend/internal/application"
	"github.com/acceptorders/backend/internal/domain"
	"github.com/gin-gonic/gin"
)

type BidHandler struct {
	bidService *application.BidService
}

func NewBidHandler(bidService *application.BidService) *BidHandler {
	return &BidHandler{bidService: bidService}
}

func (h *BidHandler) Create(c *gin.Context) {
	freelancerID := c.GetInt64("user_id")
	taskID, err := strconv.ParseInt(c.Param("id"), 10, 64)
	if err != nil {
		c.JSON(http.StatusBadRequest, domain.ApiResponse{Code: 1001, Message: "Invalid task ID"})
		return
	}

	var input application.CreateBidInput
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, domain.ApiResponse{Code: 1001, Message: "Invalid request"})
		return
	}
	input.TaskID = taskID

	bid, err := h.bidService.PlaceBid(freelancerID, input)
	if err != nil {
		c.JSON(http.StatusBadRequest, domain.ApiResponse{Code: 3001, Message: err.Error()})
		return
	}

	c.JSON(http.StatusCreated, domain.ApiResponse{Code: 0, Message: "success", Data: bid})
}

func (h *BidHandler) ListByTask(c *gin.Context) {
	taskID, err := strconv.ParseInt(c.Param("id"), 10, 64)
	if err != nil {
		c.JSON(http.StatusBadRequest, domain.ApiResponse{Code: 1001, Message: "Invalid task ID"})
		return
	}

	bids, err := h.bidService.GetBidsForTask(taskID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, domain.ApiResponse{Code: 5000, Message: err.Error()})
		return
	}

	c.JSON(http.StatusOK, domain.ApiResponse{Code: 0, Message: "success", Data: bids})
}

func (h *BidHandler) Accept(c *gin.Context) {
	employerID := c.GetInt64("user_id")
	bidID, err := strconv.ParseInt(c.Param("id"), 10, 64)
	if err != nil {
		c.JSON(http.StatusBadRequest, domain.ApiResponse{Code: 1001, Message: "Invalid bid ID"})
		return
	}

	output, err := h.bidService.AcceptBid(employerID, bidID)
	if err != nil {
		c.JSON(http.StatusBadRequest, domain.ApiResponse{Code: 3001, Message: err.Error()})
		return
	}

	c.JSON(http.StatusOK, domain.ApiResponse{Code: 0, Message: "Bid accepted, Escrow created", Data: output})
}

func (h *BidHandler) ListMy(c *gin.Context) {
	freelancerID := c.GetInt64("user_id")

	bids, err := h.bidService.GetMyBids(freelancerID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, domain.ApiResponse{Code: 5000, Message: err.Error()})
		return
	}

	c.JSON(http.StatusOK, domain.ApiResponse{Code: 0, Message: "success", Data: bids})
}
