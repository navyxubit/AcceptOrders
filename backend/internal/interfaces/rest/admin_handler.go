package rest

import (
	"strconv"
	"time"

	"github.com/acceptorders/backend/internal/domain"
	"github.com/gin-gonic/gin"
	"github.com/jmoiron/sqlx"
)

type AdminHandler struct{ db *sqlx.DB }

func NewAdminHandler(db *sqlx.DB) *AdminHandler { return &AdminHandler{db: db} }

type AdminUser struct {
	ID          int64  `json:"id"`
	Name        string `json:"name"`
	Email       string `json:"email"`
	AccountType string `json:"account_type"`
	Level       int    `json:"level"`
	CreditScore int    `json:"credit_score"`
	Verified    bool   `json:"verified"`
	CreatedAt   string `json:"created_at"`
}

type AdminTask struct {
	ID        int64  `json:"id"`
	Title     string `json:"title"`
	Employer  string `json:"employer"`
	Budget    int64  `json:"budget"`
	Currency  string `json:"currency"`
	Status    string `json:"status"`
	BidCount  int    `json:"bid_count"`
	CreatedAt string `json:"created_at"`
}

func (h *AdminHandler) auditLog(adminID int64, action, detail string) {
	h.db.Exec(`INSERT INTO notifications (user_id, type, title, body, created_at)
		VALUES ($1, 'SYSTEM', $2, $3, $4)`, adminID, action, detail, time.Now())
}

func (h *AdminHandler) ListUsers(c *gin.Context) {
	page, _ := strconv.Atoi(c.DefaultQuery("page", "1"))
	pageSize, _ := strconv.Atoi(c.DefaultQuery("page_size", "20"))
	search := c.Query("q")
	offset := (page - 1) * pageSize

	query := `SELECT id, display_name, email, account_type, level, credit_score, verified, created_at FROM users WHERE deleted_at IS NULL`
	var args []interface{}
	argIdx := 1
	if search != "" {
		query += ` AND (display_name ILIKE $1 OR email ILIKE $2)`
		like := "%" + search + "%"
		args = append(args, like, like)
		argIdx = 3
	}

	var total int64
	h.db.QueryRow("SELECT COUNT(*) FROM users WHERE deleted_at IS NULL").Scan(&total)

	query += ` ORDER BY created_at DESC LIMIT $` + strconv.Itoa(argIdx) + ` OFFSET $` + strconv.Itoa(argIdx+1)
	args = append(args, pageSize, offset)

	rows, err := h.db.Queryx(query, args...)
	if err != nil {
		c.JSON(500, domain.ApiResponse{Code: 5000, Message: err.Error()})
		return
	}
	defer rows.Close()

	var users []AdminUser
	for rows.Next() {
		var u AdminUser
		rows.Scan(&u.ID, &u.Name, &u.Email, &u.AccountType, &u.Level, &u.CreditScore, &u.Verified, &u.CreatedAt)
		users = append(users, u)
	}
	c.JSON(200, domain.ApiResponse{Code: 0, Message: "success", Data: domain.PaginatedResponse{Items: users, Total: total, Page: page, PageSize: pageSize}})
}

func (h *AdminHandler) GetUser(c *gin.Context) {
	id, _ := strconv.ParseInt(c.Param("id"), 10, 64)
	var d struct {
		ID int64 `json:"id"`; Name string `json:"name"`; Email string `json:"email"`
		AccountType string `json:"account_type"`; Level int `json:"level"`
		CreditScore int `json:"credit_score"`; Verified bool `json:"verified"`
		Bio string `json:"bio"`; Location string `json:"location"`
		CompletedTasks int `json:"completed_tasks"`; Rating float64 `json:"rating"`
		CreatedAt string `json:"created_at"`
	}
	err := h.db.QueryRow(`SELECT u.id, u.display_name, u.email, u.account_type, u.level, u.credit_score, u.verified,
		COALESCE(u.bio,''), COALESCE(u.location,''),
		COALESCE((SELECT COUNT(*) FROM bids WHERE freelancer_id=u.id),0),
		COALESCE((SELECT AVG(rating) FROM reviews WHERE reviewee_id=u.id),0),
		u.created_at::text FROM users u WHERE u.id=$1 AND u.deleted_at IS NULL`, id).
		Scan(&d.ID, &d.Name, &d.Email, &d.AccountType, &d.Level, &d.CreditScore, &d.Verified, &d.Bio, &d.Location, &d.CompletedTasks, &d.Rating, &d.CreatedAt)
	if err != nil {
		c.JSON(404, domain.ApiResponse{Code: 4001, Message: "User not found"})
		return
	}
	c.JSON(200, domain.ApiResponse{Code: 0, Message: "success", Data: d})
}

func (h *AdminHandler) UpdateUser(c *gin.Context) {
	id, _ := strconv.ParseInt(c.Param("id"), 10, 64)
	adminID := c.GetInt64("user_id")
	var body struct {
		DisplayName *string `json:"display_name"`
		Level       *int    `json:"level"`
		CreditScore *int    `json:"credit_score"`
		Verified    *bool   `json:"verified"`
		Ban         *bool   `json:"ban"`
	}
	if err := c.ShouldBindJSON(&body); err != nil {
		c.JSON(400, domain.ApiResponse{Code: 1001, Message: "Invalid request"})
		return
	}
	if body.DisplayName != nil { h.db.Exec("UPDATE users SET display_name=$1 WHERE id=$2", *body.DisplayName, id) }
	if body.Level != nil       { h.db.Exec("UPDATE users SET level=$1 WHERE id=$2", *body.Level, id) }
	if body.CreditScore != nil { h.db.Exec("UPDATE users SET credit_score=$1 WHERE id=$2", *body.CreditScore, id) }
	if body.Verified != nil    { h.db.Exec("UPDATE users SET verified=$1 WHERE id=$2", *body.Verified, id) }
	if body.Ban != nil && *body.Ban { h.db.Exec("UPDATE users SET deleted_at=NOW() WHERE id=$1", id) }
	h.auditLog(adminID, "USER_UPDATE", "Updated user "+strconv.FormatInt(id, 10))
	c.JSON(200, domain.ApiResponse{Code: 0, Message: "User updated"})
}

func (h *AdminHandler) ListTasks(c *gin.Context) {
	page, _ := strconv.Atoi(c.DefaultQuery("page", "1"))
	pageSize, _ := strconv.Atoi(c.DefaultQuery("page_size", "20"))
	status := c.Query("status")
	offset := (page - 1) * pageSize

	where := "t.deleted_at IS NULL"
	args := []interface{}{}
	argIdx := 1
	if status != "" {
		where += " AND t.status = $" + strconv.Itoa(argIdx)
		args = append(args, status)
		argIdx++
	}
	var total int64
	h.db.QueryRow("SELECT COUNT(*) FROM tasks t WHERE "+where, args...).Scan(&total)

	query := `SELECT t.id, t.title, u.display_name, t.budget, t.currency, t.status, t.bid_count, t.created_at
		FROM tasks t JOIN users u ON t.employer_id = u.id WHERE ` + where +
		` ORDER BY t.created_at DESC LIMIT $` + strconv.Itoa(argIdx) + ` OFFSET $` + strconv.Itoa(argIdx+1)
	args = append(args, pageSize, offset)

	rows, _ := h.db.Queryx(query, args...)
	defer rows.Close()
	var tasks []AdminTask
	for rows.Next() {
		var t AdminTask
		rows.Scan(&t.ID, &t.Title, &t.Employer, &t.Budget, &t.Currency, &t.Status, &t.BidCount, &t.CreatedAt)
		tasks = append(tasks, t)
	}
	c.JSON(200, domain.ApiResponse{Code: 0, Message: "success", Data: domain.PaginatedResponse{Items: tasks, Total: total, Page: page, PageSize: pageSize}})
}

func (h *AdminHandler) UpdateTaskStatus(c *gin.Context) {
	id, _ := strconv.ParseInt(c.Param("id"), 10, 64)
	adminID := c.GetInt64("user_id")
	var body struct {
		Status string `json:"status"`
		Reason string `json:"reason"`
	}
	if err := c.ShouldBindJSON(&body); err != nil {
		c.JSON(400, domain.ApiResponse{Code: 1001, Message: "Invalid request"})
		return
	}
	h.db.Exec("UPDATE tasks SET status=$1, updated_at=NOW() WHERE id=$2", body.Status, id)
	h.auditLog(adminID, "TASK_STATUS", "Task "+strconv.FormatInt(id, 10)+" → "+body.Status+": "+body.Reason)
	c.JSON(200, domain.ApiResponse{Code: 0, Message: "Task status updated"})
}

func (h *AdminHandler) ListEscrows(c *gin.Context) {
	rows, _ := h.db.Queryx(`SELECT e.id, t.title, e.total_amount, e.currency, e.amount_released, e.status, 
		(SELECT COUNT(*) FROM escrow_stages WHERE escrow_id=e.id),
		(SELECT COUNT(*) FROM escrow_stages WHERE escrow_id=e.id AND status='released')
		FROM escrows e JOIN tasks t ON e.task_id=t.id ORDER BY e.created_at DESC LIMIT 50`)
	defer rows.Close()

	type EscrowRow struct {
		ID int64 `json:"id"`; Task string `json:"task"`; Total int64 `json:"total_amount"`
		Currency string `json:"currency"`; Released int64 `json:"released"`; Status string `json:"status"`
		Stages string `json:"stages"`
	}
	var list []EscrowRow
	for rows.Next() {
		var e EscrowRow; var totalS, releasedS int
		rows.Scan(&e.ID, &e.Task, &e.Total, &e.Currency, &e.Released, &e.Status, &totalS, &releasedS)
		e.Stages = strconv.Itoa(releasedS) + "/" + strconv.Itoa(totalS)
		list = append(list, e)
	}
	var held, released, commission int64
	h.db.QueryRow("SELECT COALESCE(SUM(total_amount-amount_released),0) FROM escrows WHERE status IN ('HELD','PARTIALLY_RELEASED')").Scan(&held)
	h.db.QueryRow("SELECT COALESCE(SUM(amount_released),0) FROM escrows").Scan(&released)
	h.db.QueryRow("SELECT COALESCE(SUM(commission),0) FROM escrows").Scan(&commission)
	c.JSON(200, domain.ApiResponse{Code: 0, Message: "success", Data: gin.H{
		"escrows": list, "held": held, "released": released, "commission": commission,
	}})
}

func (h *AdminHandler) EscrowAction(c *gin.Context) {
	id, _ := strconv.ParseInt(c.Param("id"), 10, 64)
	adminID := c.GetInt64("user_id")
	var body struct {
		Action string `json:"action"`
		Reason string `json:"reason"`
	}
	if err := c.ShouldBindJSON(&body); err != nil {
		c.JSON(400, domain.ApiResponse{Code: 1001, Message: "Invalid request"})
		return
	}
	switch body.Action {
	case "release_all":
		h.db.Exec("UPDATE escrows SET status='FULLY_RELEASED', amount_released=total_amount-commission, amount_remaining=0, updated_at=NOW() WHERE id=$1", id)
		h.db.Exec("UPDATE escrow_stages SET status='released', released_at=NOW() WHERE escrow_id=$1", id)
	case "refund":
		h.db.Exec("UPDATE escrows SET status='REFUNDED', updated_at=NOW() WHERE id=$1", id)
	default:
		c.JSON(400, domain.ApiResponse{Code: 1001, Message: "Invalid action"})
		return
	}
	h.auditLog(adminID, "ESCROW_"+body.Action, "Escrow "+strconv.FormatInt(id, 10)+": "+body.Reason)
	c.JSON(200, domain.ApiResponse{Code: 0, Message: "Escrow " + body.Action + " completed"})
}

func (h *AdminHandler) ListDisputes(c *gin.Context) {
	rows, _ := h.db.Queryx(`SELECT t.id, t.title, e.filed_by, e.against, e.reason, e.status, e.created_at
		FROM disputes e JOIN tasks t ON e.task_id=t.id ORDER BY e.created_at DESC LIMIT 50`)
	defer rows.Close()
	type D struct {
		ID int64 `json:"id"`; Task string `json:"task"`; FiledBy string `json:"filed_by"`
		Against string `json:"against"`; Reason string `json:"reason"`; Status string `json:"status"`
		CreatedAt string `json:"created_at"`
	}
	var list []D
	for rows.Next() { var d D; rows.Scan(&d.ID, &d.Task, &d.FiledBy, &d.Against, &d.Reason, &d.Status, &d.CreatedAt); list = append(list, d) }
	if list == nil { list = []D{} }
	c.JSON(200, domain.ApiResponse{Code: 0, Message: "success", Data: list})
}

func (h *AdminHandler) ResolveDispute(c *gin.Context) {
	id, _ := strconv.ParseInt(c.Param("id"), 10, 64)
	adminID := c.GetInt64("user_id")
	var body struct {
		Resolution string `json:"resolution"`
		Note       string `json:"note"`
		Refund     *bool  `json:"refund"`
	}
	if err := c.ShouldBindJSON(&body); err != nil {
		c.JSON(400, domain.ApiResponse{Code: 1001, Message: "Invalid request"})
		return
	}
	h.db.Exec("UPDATE disputes SET status=$1, resolution=$2, resolved_at=NOW() WHERE id=$3", body.Resolution, body.Note, id)
	if body.Refund != nil && *body.Refund {
		h.db.Exec(`UPDATE escrows SET status='REFUNDED', updated_at=NOW() WHERE task_id=(SELECT task_id FROM disputes WHERE id=$1)`, id)
	}
	h.auditLog(adminID, "DISPUTE_RESOLVED", "Dispute "+strconv.FormatInt(id, 10)+" → "+body.Resolution)
	c.JSON(200, domain.ApiResponse{Code: 0, Message: "Dispute resolved"})
}

func (h *AdminHandler) Stats(c *gin.Context) {
	var users, tasks, escrowTotal, disputesOpen int64
	h.db.QueryRow("SELECT COUNT(*) FROM users WHERE deleted_at IS NULL").Scan(&users)
	h.db.QueryRow("SELECT COUNT(*) FROM tasks WHERE deleted_at IS NULL").Scan(&tasks)
	h.db.QueryRow("SELECT COALESCE(SUM(total_amount),0) FROM escrows WHERE status IN ('HELD','PARTIALLY_RELEASED')").Scan(&escrowTotal)
	h.db.QueryRow("SELECT COUNT(*) FROM disputes WHERE status='Open' OR status='Under Review'").Scan(&disputesOpen)
	c.JSON(200, domain.ApiResponse{Code: 0, Message: "success", Data: gin.H{
		"total_users": users, "total_tasks": tasks, "escrow_total": escrowTotal, "open_disputes": disputesOpen,
	}})
}

func (h *AdminHandler) AuditLog(c *gin.Context) {
	rows, _ := h.db.Queryx(`SELECT n.id, n.type, n.title, n.body, n.created_at, COALESCE(u.display_name,'')
		FROM notifications n LEFT JOIN users u ON n.user_id=u.id
		WHERE n.type IN ('USER_UPDATE','TASK_STATUS','ESCROW_release_all','ESCROW_refund','DISPUTE_RESOLVED')
		ORDER BY n.created_at DESC LIMIT 100`)
	defer rows.Close()
	type L struct {
		ID int64 `json:"id"`; Type string `json:"type"`; Title string `json:"title"`
		Body string `json:"body"`; Admin string `json:"admin"`; CreatedAt string `json:"created_at"`
	}
	var logs []L
	for rows.Next() { var l L; rows.Scan(&l.ID, &l.Type, &l.Title, &l.Body, &l.CreatedAt, &l.Admin); logs = append(logs, l) }
	if logs == nil { logs = []L{} }
	c.JSON(200, domain.ApiResponse{Code: 0, Message: "success", Data: logs})
}
