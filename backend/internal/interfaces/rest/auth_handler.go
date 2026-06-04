package rest

import (
	"net/http"

	"github.com/acceptorders/backend/internal/application"
	"github.com/acceptorders/backend/internal/domain"
	"github.com/gin-gonic/gin"
)

type AuthHandler struct {
	authService *application.AuthService
}

func NewAuthHandler(authService *application.AuthService) *AuthHandler {
	return &AuthHandler{authService: authService}
}

// Register godoc
// @Summary Register a new user
// @Tags Auth
// @Accept json
// @Produce json
// @Param body body application.RegisterInput true "Registration details"
// @Success 201 {object} domain.ApiResponse
// @Router /api/v1/auth/register [post]
func (h *AuthHandler) Register(c *gin.Context) {
	var input application.RegisterInput
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, domain.ApiResponse{
			Code:    1001,
			Message: "Invalid request body: " + err.Error(),
		})
		return
	}

	output, err := h.authService.Register(input)
	if err != nil {
		code := 3001
		status := http.StatusConflict
		msg := err.Error()

		if msg == "email already registered" {
			code = 3001
		} else {
			code = 5000
			status = http.StatusInternalServerError
		}

		c.JSON(status, domain.ApiResponse{Code: code, Message: msg})
		return
	}

	c.JSON(http.StatusCreated, domain.ApiResponse{
		Code:    0,
		Message: "success",
		Data:    output,
	})
}

func (h *AuthHandler) Login(c *gin.Context) {
	var input application.LoginInput
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, domain.ApiResponse{
			Code:    1001,
			Message: "Invalid request body: " + err.Error(),
		})
		return
	}

	output, err := h.authService.Login(input)
	if err != nil {
		c.JSON(http.StatusUnauthorized, domain.ApiResponse{
			Code:    2001,
			Message: err.Error(),
		})
		return
	}

	c.JSON(http.StatusOK, domain.ApiResponse{
		Code:    0,
		Message: "success",
		Data:    output,
	})
}

func (h *AuthHandler) RefreshToken(c *gin.Context) {
	var body struct {
		RefreshToken string `json:"refresh_token"`
	}
	if err := c.ShouldBindJSON(&body); err != nil {
		c.JSON(http.StatusBadRequest, domain.ApiResponse{
			Code:    1001,
			Message: "refresh_token is required",
		})
		return
	}

	tokens, err := h.authService.RefreshToken(body.RefreshToken)
	if err != nil {
		c.JSON(http.StatusUnauthorized, domain.ApiResponse{
			Code:    2001,
			Message: err.Error(),
		})
		return
	}

	c.JSON(http.StatusOK, domain.ApiResponse{
		Code:    0,
		Message: "success",
		Data:    tokens,
	})
}

func (h *AuthHandler) ForgotPassword(c *gin.Context) {
	var body struct {
		Email string `json:"email"`
	}
	if err := c.ShouldBindJSON(&body); err != nil {
		c.JSON(http.StatusBadRequest, domain.ApiResponse{Code: 1001, Message: "email is required"})
		return
	}

	token, err := h.authService.ForgotPassword(body.Email)
	if err != nil {
		c.JSON(http.StatusInternalServerError, domain.ApiResponse{Code: 5000, Message: err.Error()})
		return
	}

	// Always return success — don't reveal whether email exists
	c.JSON(http.StatusOK, domain.ApiResponse{
		Code:    0,
		Message: "If the email exists, a reset link has been sent",
		Data:    gin.H{"reset_token": token}, // In production: send via email, don't return token
	})
}

func (h *AuthHandler) ResetPassword(c *gin.Context) {
	var body struct {
		Token       string `json:"token"`
		NewPassword string `json:"new_password"`
	}
	if err := c.ShouldBindJSON(&body); err != nil {
		c.JSON(http.StatusBadRequest, domain.ApiResponse{Code: 1001, Message: "token and new_password are required"})
		return
	}

	if err := h.authService.ResetPassword(body.Token, body.NewPassword); err != nil {
		c.JSON(http.StatusBadRequest, domain.ApiResponse{Code: 3001, Message: err.Error()})
		return
	}

	c.JSON(http.StatusOK, domain.ApiResponse{Code: 0, Message: "Password reset successfully"})
}

func (h *AuthHandler) Me(c *gin.Context) {
	userID, exists := c.Get("user_id")
	if !exists {
		c.JSON(http.StatusUnauthorized, domain.ApiResponse{Code: 2002, Message: "unauthorized"})
		return
	}

	c.JSON(http.StatusOK, domain.ApiResponse{
		Code:    0,
		Message: "success",
		Data: gin.H{
			"user_id":      userID,
			"email":        c.GetString("email"),
			"account_type": c.GetString("account_type"),
		},
	})
}
