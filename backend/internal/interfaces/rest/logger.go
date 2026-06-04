package rest

import (
	"log"
	"time"

	"github.com/gin-gonic/gin"
)

// RequestLogger logs every incoming request with method, path, status, and latency.
func RequestLogger() gin.HandlerFunc {
	return func(c *gin.Context) {
		start := time.Now()
		c.Next()
		latency := time.Since(start)
		status := c.Writer.Status()
		method := c.Request.Method
		path := c.Request.URL.Path

		if status >= 400 {
			log.Printf("[%s] %s %s %d %v", time.Now().Format(time.RFC3339), method, path, status, latency)
		}
	}
}
