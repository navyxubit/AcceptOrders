package domain

import "time"

// ── Enums ──

type OrderType string

const (
	OrderDomestic      OrderType = "DOMESTIC"
	OrderInternational OrderType = "INTERNATIONAL"
)

type TaskMode string

const (
	ModeBid        TaskMode = "BID"
	ModeFixedPrice TaskMode = "FIXED_PRICE"
	ModeHourly     TaskMode = "HOURLY"
)

type TaskStatus string

const (
	TaskDraft      TaskStatus = "DRAFT"
	TaskPublished  TaskStatus = "PUBLISHED"
	TaskBidding    TaskStatus = "BIDDING"
	TaskInProgress TaskStatus = "IN_PROGRESS"
	TaskDelivered  TaskStatus = "DELIVERED"
	TaskCompleted  TaskStatus = "COMPLETED"
	TaskCancelled  TaskStatus = "CANCELLED"
	TaskDisputed   TaskStatus = "DISPUTED"
)

type ReleasePattern string

const (
	Release4321   ReleasePattern = "4321"
	Release5050   ReleasePattern = "5050"
	ReleaseFull   ReleasePattern = "full"
	ReleaseCustom ReleasePattern = "custom"
)

// ── Entity ──

type Task struct {
	ID                   int64          `json:"id" db:"id"`
	Title                string         `json:"title" db:"title"`
	Description          string         `json:"description" db:"description"`
	CategoryID           string         `json:"category_id" db:"category_id"`
	CategoryName         string         `json:"category_name,omitempty" db:"-"`
	SubcategoryID        string         `json:"subcategory_id" db:"subcategory_id"`
	OrderType            OrderType      `json:"order_type" db:"order_type"`
	Mode                 TaskMode       `json:"mode" db:"mode"`
	Status               TaskStatus     `json:"status" db:"status"`

	Budget               int64          `json:"budget" db:"budget"`
	Currency             string         `json:"currency" db:"currency"`
	ReleasePattern       ReleasePattern `json:"release_pattern" db:"release_pattern"`

	EmployerID           int64          `json:"employer_id" db:"employer_id"`
	EmployerName         string         `json:"employer_name,omitempty" db:"-"`

	BidCount             int            `json:"bid_count" db:"bid_count"`
	RequiredLevel        int            `json:"required_level" db:"required_level"`

	DeliveryDeadlineDays int            `json:"delivery_deadline_days" db:"delivery_deadline_days"`
	BiddingDeadline      *time.Time     `json:"bidding_deadline,omitempty" db:"bidding_deadline"`

	Tags                 []string       `json:"tags" db:"tags"`
	RequiresNDA          bool           `json:"requires_nda" db:"requires_nda"`

	CreatedAt            time.Time      `json:"created_at" db:"created_at"`
	UpdatedAt            time.Time      `json:"updated_at" db:"updated_at"`
}

// ── Query params ──

type TaskListParams struct {
	Page       int        `form:"page"`
	PageSize   int        `form:"page_size"`
	CategoryID string     `form:"category_id"`
	Status     TaskStatus `form:"status"`
	OrderType  OrderType  `form:"order_type"`
	Mode       TaskMode   `form:"mode"`
	MinBudget  int64      `form:"min_budget"`
	MaxBudget  int64      `form:"max_budget"`
	Sort       string     `form:"sort"`
	Q          string     `form:"q"`
}

// ── Repository interface ──

type TaskRepository interface {
	Create(task *Task) error
	FindByID(id int64) (*Task, error)
	List(params TaskListParams) ([]Task, int64, error)
	ListByEmployer(employerID int64, params TaskListParams) ([]Task, int64, error)
	UpdateStatus(id int64, status TaskStatus) error
}

// ── Category ──

type TaskCategory struct {
	ID            string            `json:"id"`
	Name          string            `json:"name"`
	Subcategories []TaskSubcategory `json:"subcategories"`
}

type TaskSubcategory struct {
	ID   string `json:"id"`
	Name string `json:"name"`
}

// Categories returns the 10 main categories as defined in docs/02.
func Categories() []TaskCategory {
	return []TaskCategory{
		{ID: "C01", Name: "Design & Creative", Subcategories: []TaskSubcategory{
			{ID: "C0101", Name: "Logo Design"}, {ID: "C0102", Name: "UI Design"}, {ID: "C0103", Name: "Branding"},
		}},
		{ID: "C02", Name: "Software Development", Subcategories: []TaskSubcategory{
			{ID: "C0201", Name: "Web Development"}, {ID: "C0202", Name: "Mobile Development"}, {ID: "C0203", Name: "API Development"},
		}},
		{ID: "C03", Name: "Writing & Translation", Subcategories: []TaskSubcategory{
			{ID: "C0301", Name: "Copywriting"}, {ID: "C0302", Name: "Translation"}, {ID: "C0303", Name: "Localization"},
		}},
		{ID: "C04", Name: "Video & Multimedia", Subcategories: []TaskSubcategory{
			{ID: "C0401", Name: "Video Editing"}, {ID: "C0402", Name: "Animation"}, {ID: "C0403", Name: "Post-Production"},
		}},
		{ID: "C05", Name: "Marketing", Subcategories: []TaskSubcategory{
			{ID: "C0501", Name: "SEO"}, {ID: "C0502", Name: "Social Media"}, {ID: "C0503", Name: "Advertising"},
		}},
		{ID: "C06", Name: "Business & Consulting", Subcategories: []TaskSubcategory{
			{ID: "C0601", Name: "Strategy"}, {ID: "C0602", Name: "Market Research"}, {ID: "C0603", Name: "Financial Advisory"},
		}},
		{ID: "C07", Name: "Data & AI", Subcategories: []TaskSubcategory{
			{ID: "C0701", Name: "Machine Learning"}, {ID: "C0702", Name: "Data Analytics"}, {ID: "C0703", Name: "Data Labeling"},
		}},
		{ID: "C08", Name: "E-commerce", Subcategories: []TaskSubcategory{
			{ID: "C0801", Name: "Product Photography"}, {ID: "C0802", Name: "Listing Optimization"}, {ID: "C0803", Name: "Store Management"},
		}},
		{ID: "C09", Name: "Admin Support", Subcategories: []TaskSubcategory{
			{ID: "C0901", Name: "Virtual Assistant"}, {ID: "C0902", Name: "Data Entry"}, {ID: "C0903", Name: "Document Processing"},
		}},
		{ID: "C10", Name: "Audio", Subcategories: []TaskSubcategory{
			{ID: "C1001", Name: "Audio Editing"}, {ID: "C1002", Name: "Mixing & Mastering"}, {ID: "C1003", Name: "Podcast Production"},
		}},
	}
}
