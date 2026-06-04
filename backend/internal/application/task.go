package application

import (
	"errors"
	"time"

	"github.com/acceptorders/backend/internal/domain"
)

type TaskService struct {
	taskRepo domain.TaskRepository
}

func NewTaskService(taskRepo domain.TaskRepository) *TaskService {
	return &TaskService{taskRepo: taskRepo}
}

type CreateTaskInput struct {
	Title                string                `json:"title"`
	Description          string                `json:"description"`
	CategoryID           string                `json:"category_id"`
	SubcategoryID        string                `json:"subcategory_id"`
	OrderType            domain.OrderType      `json:"order_type"`
	Mode                 domain.TaskMode       `json:"mode"`
	Budget               int64                 `json:"budget"`
	Currency             string                `json:"currency"`
	ReleasePattern       domain.ReleasePattern `json:"release_pattern"`
	DeliveryDeadlineDays int                   `json:"delivery_deadline_days"`
	RequiredLevel        int                   `json:"required_level"`
	Tags                 []string              `json:"tags"`
	RequiresNDA          bool                  `json:"requires_nda"`
}

func (s *TaskService) CreateTask(employerID int64, input CreateTaskInput) (*domain.Task, error) {
	if input.Title == "" || input.Description == "" || input.CategoryID == "" {
		return nil, errors.New("title, description, and category_id are required")
	}
	if input.Budget <= 0 {
		return nil, errors.New("budget must be positive")
	}
	if input.DeliveryDeadlineDays < 1 {
		return nil, errors.New("delivery deadline must be at least 1 day")
	}
	if input.Currency == "" {
		input.Currency = "CNY"
	}
	if input.ReleasePattern == "" {
		input.ReleasePattern = domain.Release4321
	}

	// Set bidding deadline: 14 days from now
	deadline := time.Now().Add(14 * 24 * time.Hour)

	task := &domain.Task{
		Title:                input.Title,
		Description:          input.Description,
		CategoryID:           input.CategoryID,
		SubcategoryID:        input.SubcategoryID,
		OrderType:            input.OrderType,
		Mode:                 input.Mode,
		Status:               domain.TaskPublished,
		Budget:               input.Budget,
		Currency:             input.Currency,
		ReleasePattern:       input.ReleasePattern,
		EmployerID:           employerID,
		RequiredLevel:        input.RequiredLevel,
		DeliveryDeadlineDays: input.DeliveryDeadlineDays,
		BiddingDeadline:      &deadline,
		Tags:                 input.Tags,
		RequiresNDA:          input.RequiresNDA,
	}

	if err := s.taskRepo.Create(task); err != nil {
		return nil, err
	}

	return task, nil
}

func (s *TaskService) GetTask(id int64) (*domain.Task, error) {
	return s.taskRepo.FindByID(id)
}

func (s *TaskService) ListTasks(params domain.TaskListParams) ([]domain.Task, int64, error) {
	return s.taskRepo.List(params)
}

func (s *TaskService) ListMyTasks(employerID int64, params domain.TaskListParams) ([]domain.Task, int64, error) {
	return s.taskRepo.ListByEmployer(employerID, params)
}
