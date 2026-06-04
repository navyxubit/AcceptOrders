package application

import (
	"fmt"

	"github.com/acceptorders/backend/internal/domain"
)

type BidService struct {
	bidRepo    domain.BidRepository
	taskRepo   domain.TaskRepository
	escrowRepo domain.EscrowRepository
}

func NewBidService(
	bidRepo domain.BidRepository,
	taskRepo domain.TaskRepository,
	escrowRepo domain.EscrowRepository,
) *BidService {
	return &BidService{bidRepo: bidRepo, taskRepo: taskRepo, escrowRepo: escrowRepo}
}

type CreateBidInput struct {
	TaskID       int64  `json:"task_id"`
	Amount       int64  `json:"amount"`
	DurationDays int    `json:"duration_days"`
	Proposal     string `json:"proposal"`
}

func (s *BidService) PlaceBid(freelancerID int64, input CreateBidInput) (*domain.Bid, error) {
	task, err := s.taskRepo.FindByID(input.TaskID)
	if err != nil {
		return nil, fmt.Errorf("task not found")
	}
	if task.Status != domain.TaskPublished && task.Status != domain.TaskBidding {
		return nil, fmt.Errorf("task is not open for bidding")
	}
	if task.EmployerID == freelancerID {
		return nil, fmt.Errorf("cannot bid on your own task")
	}

	deposit := input.Amount * 5 / 100

	bid := &domain.Bid{
		TaskID:        input.TaskID,
		FreelancerID:  freelancerID,
		Amount:        input.Amount,
		Currency:      "CNY",
		DurationDays:  input.DurationDays,
		Proposal:      input.Proposal,
		Status:        domain.BidPending,
		DepositAmount: deposit,
		DepositFrozen: true,
	}

	if err := s.bidRepo.Create(bid); err != nil {
		return nil, fmt.Errorf("create bid: %w", err)
	}
	return bid, nil
}

type AcceptBidOutput struct {
	Bid    domain.Bid            `json:"bid"`
	Escrow domain.Escrow         `json:"escrow"`
	Stages []domain.EscrowStage  `json:"stages"`
}

func (s *BidService) AcceptBid(employerID, bidID int64) (*AcceptBidOutput, error) {
	// Find the bid
	bid, err := s.bidRepo.FindByID(bidID)
	if err != nil {
		return nil, fmt.Errorf("bid not found")
	}
	if bid.Status != domain.BidPending {
		return nil, fmt.Errorf("bid is not in pending state")
	}

	// Verify employer owns the task
	task, err := s.taskRepo.FindByID(bid.TaskID)
	if err != nil {
		return nil, fmt.Errorf("task not found")
	}
	if task.EmployerID != employerID {
		return nil, fmt.Errorf("only the task employer can accept bids")
	}

	// Accept this bid
	if err := s.bidRepo.UpdateStatus(bidID, domain.BidAccepted); err != nil {
		return nil, fmt.Errorf("accept bid: %w", err)
	}
	bid.Status = domain.BidAccepted

	// Reject other bids
	allBids, _ := s.bidRepo.ListByTask(bid.TaskID)
	for _, b := range allBids {
		if b.ID != bidID && b.Status == domain.BidPending {
			_ = s.bidRepo.UpdateStatus(b.ID, domain.BidRejected)
		}
	}

	// Update task status
	if err := s.taskRepo.UpdateStatus(bid.TaskID, domain.TaskInProgress); err != nil {
		return nil, fmt.Errorf("update task status: %w", err)
	}

	// Auto-create Escrow
	commission := bid.Amount * 5 / 100
	escrow := &domain.Escrow{
		TaskID:          bid.TaskID,
		EmployerID:      employerID,
		FreelancerID:    bid.FreelancerID,
		TotalAmount:     bid.Amount,
		Currency:        "CNY",
		Commission:      commission,
		Status:          domain.EscrowHeld,
		AmountReleased:  0,
		AmountRemaining: bid.Amount - commission,
	}
	stages := domain.Default4321Stages(bid.Amount - commission)

	if err := s.escrowRepo.Create(escrow, stages); err != nil {
		return nil, fmt.Errorf("create escrow: %w", err)
	}

	return &AcceptBidOutput{Bid: *bid, Escrow: *escrow, Stages: stages}, nil
}

func (s *BidService) GetBidsForTask(taskID int64) ([]domain.Bid, error) {
	return s.bidRepo.ListByTask(taskID)
}

func (s *BidService) GetMyBids(freelancerID int64) ([]domain.Bid, error) {
	return s.bidRepo.ListByFreelancer(freelancerID)
}
