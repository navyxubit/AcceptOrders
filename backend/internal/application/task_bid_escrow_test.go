package application_test

import (
	"testing"

	"github.com/acceptorders/backend/internal/application"
	"github.com/acceptorders/backend/internal/domain"
)

// ── Mock repos ──

type mockTaskRepo struct {
	tasks  map[int64]*domain.Task
	nextID int64
}

func newMockTaskRepo() *mockTaskRepo {
	return &mockTaskRepo{tasks: make(map[int64]*domain.Task), nextID: 1}
}

func (m *mockTaskRepo) Create(task *domain.Task) error {
	task.ID = m.nextID
	m.nextID++
	m.tasks[task.ID] = task
	return nil
}
func (m *mockTaskRepo) FindByID(id int64) (*domain.Task, error) {
	if t, ok := m.tasks[id]; ok {
		return t, nil
	}
	return nil, domain.ErrNotFound
}
func (m *mockTaskRepo) List(params domain.TaskListParams) ([]domain.Task, int64, error) {
	var result []domain.Task
	for _, t := range m.tasks {
		result = append(result, *t)
	}
	return result, int64(len(result)), nil
}
func (m *mockTaskRepo) ListByEmployer(employerID int64, params domain.TaskListParams) ([]domain.Task, int64, error) {
	var result []domain.Task
	for _, t := range m.tasks {
		if t.EmployerID == employerID {
			result = append(result, *t)
		}
	}
	return result, int64(len(result)), nil
}
func (m *mockTaskRepo) UpdateStatus(id int64, status domain.TaskStatus) error {
	if t, ok := m.tasks[id]; ok {
		t.Status = status
		return nil
	}
	return domain.ErrNotFound
}

type mockBidRepo struct {
	bids   map[int64]*domain.Bid
	nextID int64
}

func newMockBidRepo() *mockBidRepo {
	return &mockBidRepo{bids: make(map[int64]*domain.Bid), nextID: 1}
}

func (m *mockBidRepo) Create(bid *domain.Bid) error {
	bid.ID = m.nextID
	m.nextID++
	m.bids[bid.ID] = bid
	return nil
}
func (m *mockBidRepo) FindByID(id int64) (*domain.Bid, error) {
	if b, ok := m.bids[id]; ok {
		return b, nil
	}
	return nil, domain.ErrNotFound
}
func (m *mockBidRepo) ListByTask(taskID int64) ([]domain.Bid, error) {
	var result []domain.Bid
	for _, b := range m.bids {
		if b.TaskID == taskID {
			result = append(result, *b)
		}
	}
	return result, nil
}
func (m *mockBidRepo) ListByFreelancer(freelancerID int64) ([]domain.Bid, error) {
	var result []domain.Bid
	for _, b := range m.bids {
		if b.FreelancerID == freelancerID {
			result = append(result, *b)
		}
	}
	return result, nil
}
func (m *mockBidRepo) UpdateStatus(id int64, status domain.BidStatus) error {
	if b, ok := m.bids[id]; ok {
		b.Status = status
		return nil
	}
	return domain.ErrNotFound
}

type mockEscrowRepo struct {
	escrows map[int64]*domain.Escrow
	stages  map[int64][]domain.EscrowStage
	nextID  int64
}

func newMockEscrowRepo() *mockEscrowRepo {
	return &mockEscrowRepo{escrows: make(map[int64]*domain.Escrow), stages: make(map[int64][]domain.EscrowStage), nextID: 1}
}

func (m *mockEscrowRepo) Create(escrow *domain.Escrow, stages []domain.EscrowStage) error {
	escrow.ID = m.nextID
	m.nextID++
	m.escrows[escrow.ID] = escrow
	m.stages[escrow.ID] = stages
	return nil
}
func (m *mockEscrowRepo) FindByTaskID(taskID int64) (*domain.Escrow, []domain.EscrowStage, error) {
	for _, e := range m.escrows {
		if e.TaskID == taskID {
			return e, m.stages[e.ID], nil
		}
	}
	return nil, nil, domain.ErrNotFound
}
func (m *mockEscrowRepo) ReleaseStage(escrowID int64, stageIndex int, amount int64) error {
	return nil
}
func (m *mockEscrowRepo) Refund(escrowID int64) error {
	if e, ok := m.escrows[escrowID]; ok {
		e.Status = domain.EscrowRefunded
		return nil
	}
	return domain.ErrNotFound
}

// ── TaskService tests ──

func TestCreateTask_Success(t *testing.T) {
	repo := newMockTaskRepo()
	svc := application.NewTaskService(repo)

	task, err := svc.CreateTask(1, application.CreateTaskInput{
		Title: "Test Task", Description: "A test task description for testing purposes",
		CategoryID: "C01", SubcategoryID: "C0101",
		OrderType: domain.OrderInternational, Mode: domain.ModeBid,
		Budget: 5000, DeliveryDeadlineDays: 14,
		Tags: []string{"test", "golang"},
	})
	if err != nil {
		t.Fatalf("expected no error, got: %v", err)
	}
	if task.Status != domain.TaskPublished {
		t.Errorf("expected PUBLISHED, got %s", task.Status)
	}
	if task.Budget != 5000 {
		t.Errorf("expected budget 5000, got %d", task.Budget)
	}
}

func TestCreateTask_MissingTitle(t *testing.T) {
	svc := application.NewTaskService(newMockTaskRepo())
	_, err := svc.CreateTask(1, application.CreateTaskInput{
		Title: "", Description: "desc", CategoryID: "C01",
	})
	if err == nil {
		t.Fatal("expected error for missing title")
	}
}

func TestCreateTask_NegativeBudget(t *testing.T) {
	svc := application.NewTaskService(newMockTaskRepo())
	_, err := svc.CreateTask(1, application.CreateTaskInput{
		Title: "T", Description: "desc", CategoryID: "C01",
		Budget: -100,
	})
	if err == nil {
		t.Fatal("expected error for negative budget")
	}
}

func TestListTasks(t *testing.T) {
	repo := newMockTaskRepo()
	svc := application.NewTaskService(repo)

	svc.CreateTask(1, application.CreateTaskInput{Title: "T1", Description: "d1", CategoryID: "C01", Budget: 1000, DeliveryDeadlineDays: 7})
	svc.CreateTask(1, application.CreateTaskInput{Title: "T2", Description: "d2", CategoryID: "C02", Budget: 2000, DeliveryDeadlineDays: 14})

	tasks, total, err := svc.ListTasks(domain.TaskListParams{Page: 1, PageSize: 20})
	if err != nil {
		t.Fatalf("list failed: %v", err)
	}
	if total != 2 {
		t.Errorf("expected 2 tasks, got %d", total)
	}
	if len(tasks) != 2 {
		t.Errorf("expected 2 items, got %d", len(tasks))
	}
}

// ── BidService tests ──

func setupBidService() (*application.BidService, *mockTaskRepo, *mockBidRepo) {
	taskRepo := newMockTaskRepo()
	bidRepo := newMockBidRepo()
	escrowRepo := newMockEscrowRepo()
	svc := application.NewBidService(bidRepo, taskRepo, escrowRepo)
	return svc, taskRepo, bidRepo
}

func TestPlaceBid_Success(t *testing.T) {
	svc, taskRepo, _ := setupBidService()

	taskRepo.Create(&domain.Task{ID: 1, Title: "T", EmployerID: 10, Status: domain.TaskPublished, Budget: 10000})

	bid, err := svc.PlaceBid(5, application.CreateBidInput{
		TaskID: 1, Amount: 9500, DurationDays: 10, Proposal: "I can do this!",
	})
	if err != nil {
		t.Fatalf("expected no error, got: %v", err)
	}
	if bid.DepositAmount != 475 { // 5% of 9500
		t.Errorf("expected deposit 475, got %d", bid.DepositAmount)
	}
	if bid.Status != domain.BidPending {
		t.Errorf("expected PENDING, got %s", bid.Status)
	}
}

func TestPlaceBid_OwnTask(t *testing.T) {
	svc, taskRepo, _ := setupBidService()
	taskRepo.Create(&domain.Task{ID: 1, Title: "T", EmployerID: 5, Status: domain.TaskPublished})

	_, err := svc.PlaceBid(5, application.CreateBidInput{TaskID: 1, Amount: 100, DurationDays: 1, Proposal: "x"})
	if err == nil {
		t.Fatal("expected error for bidding on own task")
	}
}

func TestAcceptBid_Success(t *testing.T) {
	svc, taskRepo, bidRepo := setupBidService()

	taskRepo.Create(&domain.Task{ID: 1, Title: "T", EmployerID: 10, Status: domain.TaskPublished, Budget: 10000})
	bidRepo.Create(&domain.Bid{ID: 1, TaskID: 1, FreelancerID: 5, Amount: 9000, Status: domain.BidPending})

	output, err := svc.AcceptBid(10, 1)
	if err != nil {
		t.Fatalf("accept bid failed: %v", err)
	}
	if output.Bid.Status != domain.BidAccepted {
		t.Errorf("expected ACCEPTED, got %s", output.Bid.Status)
	}
	if output.Escrow.Status != domain.EscrowHeld {
		t.Errorf("expected HELD escrow, got %s", output.Escrow.Status)
	}
	if len(output.Stages) != 4 {
		t.Errorf("expected 4 stages, got %d", len(output.Stages))
	}

	// Verify task status updated
	task, _ := taskRepo.FindByID(1)
	if task.Status != domain.TaskInProgress {
		t.Errorf("expected IN_PROGRESS, got %s", task.Status)
	}
}

func TestAcceptBid_NotEmployer(t *testing.T) {
	svc, taskRepo, bidRepo := setupBidService()

	taskRepo.Create(&domain.Task{ID: 1, Title: "T", EmployerID: 10, Status: domain.TaskPublished})
	bidRepo.Create(&domain.Bid{ID: 1, TaskID: 1, FreelancerID: 5, Amount: 9000, Status: domain.BidPending})

	_, err := svc.AcceptBid(999, 1) // wrong employer
	if err == nil {
		t.Fatal("expected error for non-employer accepting bid")
	}
}

// ── EscrowService tests ──

func setupEscrowService() (*application.EscrowService, *mockTaskRepo, *mockEscrowRepo) {
	taskRepo := newMockTaskRepo()
	escrowRepo := newMockEscrowRepo()
	svc := application.NewEscrowService(escrowRepo, taskRepo)
	return svc, taskRepo, escrowRepo
}

func TestCreateEscrow(t *testing.T) {
	svc, taskRepo, _ := setupEscrowService()
	taskRepo.Create(&domain.Task{ID: 1, Title: "T", EmployerID: 10, Status: domain.TaskPublished, Budget: 10000})

	escrow, stages, err := svc.CreateEscrow(10, 1, 5)
	if err != nil {
		t.Fatalf("create escrow failed: %v", err)
	}
	if escrow.Status != domain.EscrowHeld {
		t.Errorf("expected HELD, got %s", escrow.Status)
	}
	if escrow.Commission != 500 { // 5% of 10000
		t.Errorf("expected commission 500, got %d", escrow.Commission)
	}
	if len(stages) != 4 {
		t.Errorf("expected 4 stages, got %d", len(stages))
	}
	// Verify 4321 ratios
	expectedRatios := []float64{0.4, 0.3, 0.2, 0.1}
	for i, s := range stages {
		if s.Ratio != expectedRatios[i] {
			t.Errorf("stage %d: expected ratio %.1f, got %.1f", i, expectedRatios[i], s.Ratio)
		}
	}
}

func TestRefundEscrow(t *testing.T) {
	svc, taskRepo, escrowRepo := setupEscrowService()
	taskRepo.Create(&domain.Task{ID: 1, Title: "T", EmployerID: 10, Status: domain.TaskPublished, Budget: 10000})

	escrow, _, _ := svc.CreateEscrow(10, 1, 5)

	err := svc.Refund(10, escrow.ID)
	if err != nil {
		t.Fatalf("refund failed: %v", err)
	}

	e, _, _ := escrowRepo.FindByTaskID(1)
	if e.Status != domain.EscrowRefunded {
		t.Errorf("expected REFUNDED, got %s", e.Status)
	}
}
