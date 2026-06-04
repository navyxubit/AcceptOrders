package main

import (
	"fmt"
	"log"
	"net/http"
	"os"

	"github.com/acceptorders/backend/internal"
	"github.com/acceptorders/backend/internal/config"
	"github.com/gin-gonic/gin"
)

func main() {
	cfg := config.Load()

	app, err := internal.InitializeApp(cfg)
	if err != nil {
		log.Printf("[WARN] DB unavailable, starting in degraded mode: %v", err)
		startDegraded(cfg)
		return
	}

	addr := fmt.Sprintf(":%s", cfg.Server.Port)
	log.Printf("[Server] Starting on %s (full mode)", addr)

	srv := &http.Server{
		Addr:         addr,
		Handler:      app.Router,
		ReadTimeout:  cfg.Server.ReadTimeout,
		WriteTimeout: cfg.Server.WriteTimeout,
	}

	if err := srv.ListenAndServe(); err != nil {
		log.Fatalf("Server failed: %v", err)
	}
}

func startDegraded(cfg *config.Config) {
	gin.SetMode(gin.ReleaseMode)
	r := gin.New()
	r.Use(gin.Recovery())

	r.GET("/health", func(c *gin.Context) {
		c.JSON(200, gin.H{"status": "degraded", "db": "unavailable", "service": "acceptorders-api"})
	})

	// Return 503 for all API routes with a helpful message
	r.NoRoute(func(c *gin.Context) {
		c.JSON(503, gin.H{
			"code":    5000,
			"message": "Database unavailable — start PostgreSQL and restart the server",
		})
	})

	addr := fmt.Sprintf(":%s", cfg.Server.Port)
	log.Printf("[Server] Starting on %s (degraded — POST routes return 503)", addr)

	srv := &http.Server{
		Addr:         addr,
		Handler:      r,
		ReadTimeout:  cfg.Server.ReadTimeout,
		WriteTimeout: cfg.Server.WriteTimeout,
	}

	if err := srv.ListenAndServe(); err != nil {
		log.Fatalf("Server failed: %v", err)
		os.Exit(1)
	}
}
