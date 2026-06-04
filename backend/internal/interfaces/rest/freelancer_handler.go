package rest

import (
	"net/http"
	"strconv"

	"github.com/acceptorders/backend/internal/domain"
	"github.com/gin-gonic/gin"
	"github.com/jmoiron/sqlx"
)

type FreelancerHandler struct {
	db *sqlx.DB
}

func NewFreelancerHandler(db *sqlx.DB) *FreelancerHandler {
	return &FreelancerHandler{db: db}
}

func (h *FreelancerHandler) List(c *gin.Context) {
	page := 1
	pageSize := 20
	if p, err := strconv.Atoi(c.DefaultQuery("page", "1")); err == nil && p > 0 {
		page = p
	}
	if ps, err := strconv.Atoi(c.DefaultQuery("page_size", "20")); err == nil && ps > 0 && ps <= 100 {
		pageSize = ps
	}
	offset := (page - 1) * pageSize

	var total int64
	h.db.QueryRow("SELECT COUNT(*) FROM users WHERE account_type = 'FREELANCER' AND deleted_at IS NULL").Scan(&total)

	rows, err := h.db.Queryx(`
		SELECT id, email, display_name, avatar_url, bio, location, languages,
		       verified, level, credit_score, created_at,
		       COALESCE((SELECT COUNT(*) FROM bids WHERE freelancer_id = users.id), 0) as completed_tasks,
		       COALESCE((SELECT AVG(rating) FROM reviews WHERE reviewee_id = users.id), 0) as rating,
		       COALESCE((SELECT COUNT(*) FROM reviews WHERE reviewee_id = users.id), 0) as review_count
		FROM users
		WHERE account_type = 'FREELANCER' AND deleted_at IS NULL
		ORDER BY level DESC, credit_score DESC
		LIMIT $1 OFFSET $2
	`, pageSize, offset)
	if err != nil {
		c.JSON(http.StatusInternalServerError, domain.ApiResponse{Code: 5000, Message: err.Error()})
		return
	}
	defer rows.Close()

	type FreelancerProfile struct {
		ID             int64    `json:"id" db:"id"`
		Email          string   `json:"email" db:"email"`
		DisplayName    string   `json:"display_name" db:"display_name"`
		AvatarURL      *string  `json:"avatar_url" db:"avatar_url"`
		Bio            *string  `json:"bio" db:"bio"`
		Location       *string  `json:"location" db:"location"`
		Languages      []string `json:"languages"`
		Verified       bool     `json:"verified" db:"verified"`
		Level          int      `json:"level" db:"level"`
		CreditScore    int      `json:"credit_score" db:"credit_score"`
		CompletedTasks int      `json:"completed_tasks" db:"completed_tasks"`
		Rating         float64  `json:"rating" db:"rating"`
		ReviewCount    int      `json:"review_count" db:"review_count"`
	}

	var items []FreelancerProfile
	for rows.Next() {
		var f FreelancerProfile
		var langs []string
		var createdAt interface{}
		if err := rows.Scan(&f.ID, &f.Email, &f.DisplayName, &f.AvatarURL, &f.Bio, &f.Location,
			&langs, &f.Verified, &f.Level, &f.CreditScore, &createdAt,
			&f.CompletedTasks, &f.Rating, &f.ReviewCount); err != nil {
			continue
		}
		f.Languages = langs
		if f.Languages == nil {
			f.Languages = []string{}
		}
		items = append(items, f)
	}

	c.JSON(http.StatusOK, domain.ApiResponse{
		Code: 0, Message: "success",
		Data: domain.PaginatedResponse{Items: items, Total: total, Page: page, PageSize: pageSize},
	})
}

func (h *FreelancerHandler) Get(c *gin.Context) {
	id, err := strconv.ParseInt(c.Param("id"), 10, 64)
	if err != nil {
		c.JSON(http.StatusBadRequest, domain.ApiResponse{Code: 1001, Message: "Invalid ID"})
		return
	}

	var f struct {
		ID             int64    `json:"id" db:"id"`
		Email          string   `json:"email" db:"email"`
		DisplayName    string   `json:"display_name" db:"display_name"`
		AvatarURL      *string  `json:"avatar_url" db:"avatar_url"`
		Bio            *string  `json:"bio" db:"bio"`
		Location       *string  `json:"location" db:"location"`
		Languages      []string `json:"languages"`
		Verified       bool     `json:"verified" db:"verified"`
		Level          int      `json:"level" db:"level"`
		CreditScore    int      `json:"credit_score" db:"credit_score"`
		CompletedTasks int      `json:"completed_tasks" db:"completed_tasks"`
		Rating         float64  `json:"rating" db:"rating"`
		ReviewCount    int      `json:"review_count" db:"review_count"`
		Skills         []string `json:"skills"`
	}

	var langs []string
	err = h.db.QueryRow(`
		SELECT id, email, display_name, avatar_url, bio, location, languages,
		       verified, level, credit_score,
		       COALESCE((SELECT COUNT(*) FROM bids WHERE freelancer_id = $1), 0),
		       COALESCE((SELECT AVG(rating) FROM reviews WHERE reviewee_id = $1), 0),
		       COALESCE((SELECT COUNT(*) FROM reviews WHERE reviewee_id = $1), 0)
		FROM users WHERE id = $1 AND account_type = 'FREELANCER' AND deleted_at IS NULL
	`, id).Scan(&f.ID, &f.Email, &f.DisplayName, &f.AvatarURL, &f.Bio, &f.Location,
		&langs, &f.Verified, &f.Level, &f.CreditScore,
		&f.CompletedTasks, &f.Rating, &f.ReviewCount)
	if err != nil {
		c.JSON(http.StatusNotFound, domain.ApiResponse{Code: 4001, Message: "Freelancer not found"})
		return
	}
	f.Languages = langs
	if f.Languages == nil {
		f.Languages = []string{}
	}
	f.Skills = []string{}

	c.JSON(http.StatusOK, domain.ApiResponse{Code: 0, Message: "success", Data: f})
}
