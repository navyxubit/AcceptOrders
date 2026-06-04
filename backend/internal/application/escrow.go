package application

import (
	"fmt"

	"github.com/acceptorders/backend/internal/domain"
)

type EscrowService struct {
	escrowRepo domain.EscrowRepository
	taskRepo   domain.TaskRepository
}

func NewEscrowService(escrowRepo domain.EscrowRepository, taskRepo domain.TaskRepository) *EscrowService {
	return &EscrowService{escrowRepo: escrowRepo, taskRepo: taskRepo}
}

func (s *EscrowService) CreateEscrow(employerID, taskID, freelancerID int64) (*domain.Escrow, []domain.EscrowStage, error) {
	task, err := s.taskRepo.FindByID(taskID)
	if err != nil {
		return nil, nil, fmt.Errorf("task not found")
	}
	if task.EmployerID != employerID {
		return nil, nil, fmt.Errorf("only the employer can create Escrow")
	}

	commission := task.Budget * 5 / 100 // 5% platform commission

	escrow := &domain.Escrow{
		TaskID:          taskID,
		EmployerID:      employerID,
		FreelancerID:    freelancerID,
		TotalAmount:     task.Budget,
		Currency:        "CNY",
		Commission:      commission,
		Status:          domain.EscrowHeld,
		AmountReleased:  0,
		AmountRemaining: task.Budget - commission,
	}

	stages := domain.Default4321Stages(task.Budget - commission)

	if err := s.escrowRepo.Create(escrow, stages); err != nil {
		return nil, nil, fmt.Errorf("create escrow: %w", err)
	}

	return escrow, stages, nil
}

func (s *EscrowService) GetEscrow(taskID int64) (*domain.Escrow, []domain.EscrowStage, error) {
	return s.escrowRepo.FindByTaskID(taskID)
}

func (s *EscrowService) ReleaseStage(employerID, escrowID int64, stageIndex int) error {
	escrow, stages, err := s.escrowRepo.FindByTaskID(escrowID)
	_ = stages
	if err != nil {
		return err
	}
	if escrow.EmployerID != employerID {
		return fmt.Errorf("only the employer can release funds")
	}
	if escrow.Status != domain.EscrowHeld && escrow.Status != domain.EscrowPartiallyReleased {
		return fmt.Errorf("escrow is not in a releasable state")
	}

	// Calculate release amount based on stage
	var releaseAmount int64
	if stageIndex < len(stages) {
		releaseAmount = stages[stageIndex].Amount
	} else {
		return fmt.Errorf("invalid stage index")
	}

	return s.escrowRepo.ReleaseStage(escrow.ID, stageIndex, releaseAmount)
}

func (s *EscrowService) Refund(employerID, escrowID int64) error {
	escrow, _, err := s.escrowRepo.FindByTaskID(escrowID)
	if err != nil {
		return err
	}
	if escrow.EmployerID != employerID {
		return fmt.Errorf("only the employer can request a refund")
	}
	return s.escrowRepo.Refund(escrow.ID)
}
