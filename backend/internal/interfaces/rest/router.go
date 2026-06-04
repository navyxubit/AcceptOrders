package rest

import (
	"time"

	"github.com/acceptorders/backend/internal/infrastructure/auth"
	"github.com/gin-gonic/gin"
)

func NewRouter(
	authHandler *AuthHandler,
	taskHandler *TaskHandler,
	bidHandler *BidHandler,
	escrowHandler *EscrowHandler,
	reviewHandler *ReviewHandler,
	notifHandler *NotificationHandler,
	freelancerHandler *FreelancerHandler,
	adminHandler *AdminHandler,
	jwtManager *auth.JWTManager,
) *gin.Engine {
	r := gin.New()
	r.Use(RequestLogger())
	r.Use(gin.Recovery())
	r.Use(CORSMiddleware())

	limiter := NewRateLimiter(100, time.Minute)
	r.Use(limiter.Middleware())

	api := r.Group("/api/v1")
	{
		auth := api.Group("/auth")
		{
			auth.POST("/register", authHandler.Register)
			auth.POST("/login", authHandler.Login)
			auth.POST("/refresh", authHandler.RefreshToken)
			auth.POST("/forgot-password", authHandler.ForgotPassword)
			auth.POST("/reset-password", authHandler.ResetPassword)
		}

		// Public read-only
		api.GET("/tasks", taskHandler.List)
		api.GET("/tasks/:id", taskHandler.Get)
		api.GET("/tasks/:id/bids", bidHandler.ListByTask)
		api.GET("/categories", taskHandler.Categories)
		api.GET("/freelancers", freelancerHandler.List)
		api.GET("/freelancers/:id", freelancerHandler.Get)
		api.GET("/reviews/:userId", reviewHandler.ListByUser)

		protected := api.Group("")
		protected.Use(AuthMiddleware(jwtManager))
		{
			protected.GET("/users/me", authHandler.Me)
			protected.POST("/tasks", taskHandler.Create)
			protected.GET("/tasks/my", taskHandler.ListMy)
			protected.POST("/tasks/:id/bids", bidHandler.Create)
			protected.PUT("/bids/:id/accept", bidHandler.Accept)
			protected.GET("/bids/my", bidHandler.ListMy)
			protected.POST("/escrows", escrowHandler.Create)
			protected.GET("/escrows/:taskId", escrowHandler.Get)
			protected.POST("/escrows/:id/release", escrowHandler.Release)
			protected.POST("/escrows/:id/refund", escrowHandler.Refund)
			protected.POST("/reviews", reviewHandler.Create)
			protected.GET("/notifications", notifHandler.List)
			protected.GET("/notifications/unread-count", notifHandler.UnreadCount)
			protected.PATCH("/notifications/:id/read", notifHandler.MarkRead)

			// Admin routes
			admin := protected.Group("/admin")
			admin.GET("/users", adminHandler.ListUsers)
			admin.GET("/users/:id", adminHandler.GetUser)
			admin.PATCH("/users/:id", adminHandler.UpdateUser)
			admin.GET("/tasks", adminHandler.ListTasks)
			admin.PATCH("/tasks/:id/status", adminHandler.UpdateTaskStatus)
			admin.GET("/escrows", adminHandler.ListEscrows)
			admin.POST("/escrows/:id/action", adminHandler.EscrowAction)
			admin.GET("/disputes", adminHandler.ListDisputes)
			admin.POST("/disputes/:id/resolve", adminHandler.ResolveDispute)
			admin.GET("/stats", adminHandler.Stats)
			admin.GET("/audit-log", adminHandler.AuditLog)
		}
	}

	r.GET("/health", func(c *gin.Context) {
		c.JSON(200, gin.H{"status": "ok", "service": "acceptorders-api", "version": "1.0.0"})
	})

	return r
}
