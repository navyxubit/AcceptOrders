package persistence

import (
	"database/sql"
	"fmt"
	"strings"

	"github.com/acceptorders/backend/internal/domain"
	"github.com/jmoiron/sqlx"
	"github.com/lib/pq"
)

type TaskRepository struct {
	db *sqlx.DB
}

func NewTaskRepository(db *sqlx.DB) *TaskRepository {
	return &TaskRepository{db: db}
}

var _ domain.TaskRepository = (*TaskRepository)(nil)

func (r *TaskRepository) Create(task *domain.Task) error {
	query := `
		INSERT INTO tasks (
			title, description, category_id, subcategory_id,
			order_type, mode, status,
			budget, currency, release_pattern,
			employer_id, required_level, delivery_deadline_days,
			tags, requires_nda
		) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15)
		RETURNING id, created_at, updated_at
	`

	tags := pq.StringArray(task.Tags)
	if tags == nil {
		tags = pq.StringArray{}
	}

	err := r.db.QueryRow(
		query,
		task.Title, task.Description, task.CategoryID, task.SubcategoryID,
		task.OrderType, task.Mode, task.Status,
		task.Budget, task.Currency, task.ReleasePattern,
		task.EmployerID, task.RequiredLevel, task.DeliveryDeadlineDays,
		tags, task.RequiresNDA,
	).Scan(&task.ID, &task.CreatedAt, &task.UpdatedAt)

	if err != nil {
		return fmt.Errorf("create task: %w", err)
	}
	return nil
}

func (r *TaskRepository) FindByID(id int64) (*domain.Task, error) {
	query := `
		SELECT t.*, u.display_name AS employer_name
		FROM tasks t
		JOIN users u ON t.employer_id = u.id
		WHERE t.id = $1 AND t.deleted_at IS NULL
	`
	task, err := r.scanTask(query, id)
	if err != nil {
		return nil, err
	}
	return task, nil
}

func (r *TaskRepository) List(params domain.TaskListParams) ([]domain.Task, int64, error) {
	page := params.Page
	if page < 1 {
		page = 1
	}
	pageSize := params.PageSize
	if pageSize < 1 || pageSize > 100 {
		pageSize = 20
	}

	var conditions []string
	var args []interface{}
	argIdx := 1

	if params.CategoryID != "" {
		conditions = append(conditions, fmt.Sprintf("t.category_id = $%d", argIdx))
		args = append(args, params.CategoryID)
		argIdx++
	}
	if params.Status != "" {
		conditions = append(conditions, fmt.Sprintf("t.status = $%d", argIdx))
		args = append(args, string(params.Status))
		argIdx++
	}
	if params.OrderType != "" {
		conditions = append(conditions, fmt.Sprintf("t.order_type = $%d", argIdx))
		args = append(args, string(params.OrderType))
		argIdx++
	}
	if params.Mode != "" {
		conditions = append(conditions, fmt.Sprintf("t.mode = $%d", argIdx))
		args = append(args, string(params.Mode))
		argIdx++
	}
	if params.MinBudget > 0 {
		conditions = append(conditions, fmt.Sprintf("t.budget >= $%d", argIdx))
		args = append(args, params.MinBudget)
		argIdx++
	}
	if params.MaxBudget > 0 {
		conditions = append(conditions, fmt.Sprintf("t.budget <= $%d", argIdx))
		args = append(args, params.MaxBudget)
		argIdx++
	}
	if params.Q != "" {
		conditions = append(conditions, fmt.Sprintf("(t.title ILIKE $%d OR t.description ILIKE $%d)", argIdx, argIdx+1))
		likeQ := "%" + params.Q + "%"
		args = append(args, likeQ, likeQ)
		argIdx += 2
	}

	whereClause := "t.deleted_at IS NULL AND t.status != 'DRAFT'"
	if len(conditions) > 0 {
		whereClause += " AND " + strings.Join(conditions, " AND ")
	}

	// Count
	var total int64
	countQuery := fmt.Sprintf("SELECT COUNT(*) FROM tasks t WHERE %s", whereClause)
	if err := r.db.QueryRow(countQuery, args...).Scan(&total); err != nil {
		return nil, 0, fmt.Errorf("count tasks: %w", err)
	}

	// Sort
	sortClause := "t.created_at DESC"
	switch params.Sort {
	case "budget_desc":
		sortClause = "t.budget DESC"
	case "budget_asc":
		sortClause = "t.budget ASC"
	case "bids":
		sortClause = "t.bid_count DESC"
	case "deadline":
		sortClause = "t.bidding_deadline ASC NULLS LAST"
	}

	offset := (page - 1) * pageSize
	selectQuery := fmt.Sprintf(`
		SELECT t.*, u.display_name AS employer_name
		FROM tasks t
		JOIN users u ON t.employer_id = u.id
		WHERE %s
		ORDER BY %s
		LIMIT $%d OFFSET $%d
	`, whereClause, sortClause, argIdx, argIdx+1)

	args = append(args, pageSize, offset)
	rows, err := r.db.Queryx(selectQuery, args...)
	if err != nil {
		return nil, 0, fmt.Errorf("list tasks: %w", err)
	}
	defer rows.Close()

	var tasks []domain.Task
	for rows.Next() {
		t := domain.Task{}
		var tags pq.StringArray
		var freelancerID sql.NullInt64
		var biddingDeadline sql.NullTime
		var deletedAt sql.NullTime
		var acceptanceDeadline sql.NullTime

		if err := rows.Scan(
			&t.ID, &t.Title, &t.Description,
			&t.CategoryID, &t.SubcategoryID,
			&t.OrderType, &t.Mode, &t.Status,
			&t.Budget, &t.Currency, &t.ReleasePattern,
			&t.EmployerID, &freelancerID,
			&t.BidCount, &t.RequiredLevel,
			&t.DeliveryDeadlineDays, &biddingDeadline, &acceptanceDeadline,
			&tags, &t.RequiresNDA,
			&t.CreatedAt, &t.UpdatedAt, &deletedAt,
			&t.EmployerName,
		); err != nil {
			return nil, 0, fmt.Errorf("scan task: %w", err)
		}

		t.Tags = []string(tags)
		if biddingDeadline.Valid {
			t.BiddingDeadline = &biddingDeadline.Time
		}
		tasks = append(tasks, t)
	}

	return tasks, total, nil
}

func (r *TaskRepository) ListByEmployer(employerID int64, params domain.TaskListParams) ([]domain.Task, int64, error) {
	page := params.Page
	if page < 1 {
		page = 1
	}
	pageSize := params.PageSize
	if pageSize < 1 || pageSize > 100 {
		pageSize = 20
	}

	offset := (page - 1) * pageSize

	var total int64
	if err := r.db.QueryRow(
		"SELECT COUNT(*) FROM tasks WHERE employer_id = $1 AND deleted_at IS NULL",
		employerID,
	).Scan(&total); err != nil {
		return nil, 0, fmt.Errorf("count employer tasks: %w", err)
	}

	rows, err := r.db.Queryx(`
		SELECT t.*, u.display_name AS employer_name
		FROM tasks t
		JOIN users u ON t.employer_id = u.id
		WHERE t.employer_id = $1 AND t.deleted_at IS NULL
		ORDER BY t.created_at DESC
		LIMIT $2 OFFSET $3
	`, employerID, pageSize, offset)
	if err != nil {
		return nil, 0, fmt.Errorf("list employer tasks: %w", err)
	}
	defer rows.Close()

	var tasks []domain.Task
	for rows.Next() {
		t := domain.Task{}
		var tags pq.StringArray
		var freelancerID sql.NullInt64
		var biddingDeadline, acceptanceDeadline, deletedAt sql.NullTime

		if err := rows.Scan(
			&t.ID, &t.Title, &t.Description,
			&t.CategoryID, &t.SubcategoryID,
			&t.OrderType, &t.Mode, &t.Status,
			&t.Budget, &t.Currency, &t.ReleasePattern,
			&t.EmployerID, &freelancerID,
			&t.BidCount, &t.RequiredLevel,
			&t.DeliveryDeadlineDays, &biddingDeadline, &acceptanceDeadline,
			&tags, &t.RequiresNDA,
			&t.CreatedAt, &t.UpdatedAt, &deletedAt,
			&t.EmployerName,
		); err != nil {
			return nil, 0, fmt.Errorf("scan task: %w", err)
		}
		t.Tags = []string(tags)
		if biddingDeadline.Valid {
			t.BiddingDeadline = &biddingDeadline.Time
		}
		tasks = append(tasks, t)
	}

	return tasks, total, nil
}

func (r *TaskRepository) UpdateStatus(id int64, status domain.TaskStatus) error {
	result, err := r.db.Exec(
		"UPDATE tasks SET status = $1, updated_at = NOW() WHERE id = $2 AND deleted_at IS NULL",
		string(status), id,
	)
	if err != nil {
		return fmt.Errorf("update task status: %w", err)
	}
	rows, _ := result.RowsAffected()
	if rows == 0 {
		return fmt.Errorf("task not found")
	}
	return nil
}

func (r *TaskRepository) scanTask(query string, args ...interface{}) (*domain.Task, error) {
	t := domain.Task{}
	var tags pq.StringArray
	var freelancerID sql.NullInt64
	var biddingDeadline, acceptanceDeadline, deletedAt sql.NullTime

	err := r.db.QueryRow(query, args...).Scan(
		&t.ID, &t.Title, &t.Description,
		&t.CategoryID, &t.SubcategoryID,
		&t.OrderType, &t.Mode, &t.Status,
		&t.Budget, &t.Currency, &t.ReleasePattern,
		&t.EmployerID, &freelancerID,
		&t.BidCount, &t.RequiredLevel,
		&t.DeliveryDeadlineDays, &biddingDeadline, &acceptanceDeadline,
		&tags, &t.RequiresNDA,
		&t.CreatedAt, &t.UpdatedAt, &deletedAt,
		&t.EmployerName,
	)
	if err == sql.ErrNoRows {
		return nil, fmt.Errorf("task not found")
	}
	if err != nil {
		return nil, fmt.Errorf("scan task: %w", err)
	}

	t.Tags = []string(tags)
	if biddingDeadline.Valid {
		t.BiddingDeadline = &biddingDeadline.Time
	}
	return &t, nil
}
