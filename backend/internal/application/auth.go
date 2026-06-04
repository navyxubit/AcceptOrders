package application

import (
	"errors"
	"fmt"

	"github.com/acceptorders/backend/internal/domain"
	"github.com/acceptorders/backend/internal/infrastructure/auth"
	"golang.org/x/crypto/bcrypt"
)

type AuthService struct {
	userRepo domain.UserRepository
	jwt      *auth.JWTManager
}

func NewAuthService(userRepo domain.UserRepository, jwt *auth.JWTManager) *AuthService {
	return &AuthService{userRepo: userRepo, jwt: jwt}
}

type RegisterInput struct {
	AccountType domain.AccountType `json:"account_type"`
	Email       string             `json:"email"`
	Password    string             `json:"password"`
	DisplayName string             `json:"display_name,omitempty"`
}

type LoginInput struct {
	Email    string `json:"email"`
	Password string `json:"password"`
}

type AuthOutput struct {
	User  domain.User      `json:"user"`
	Tokens auth.TokenPair  `json:"tokens"`
}

func (s *AuthService) Register(input RegisterInput) (*AuthOutput, error) {
	if input.Email == "" || input.Password == "" {
		return nil, errors.New("email and password are required")
	}
	if len(input.Password) < 8 {
		return nil, errors.New("password must be at least 8 characters")
	}
	if input.AccountType != domain.AccountEmployer && input.AccountType != domain.AccountFreelancer {
		return nil, errors.New("account_type must be EMPLOYER or FREELANCER")
	}

	hash, err := bcrypt.GenerateFromPassword([]byte(input.Password), bcrypt.DefaultCost)
	if err != nil {
		return nil, fmt.Errorf("hash password: %w", err)
	}

	displayName := input.DisplayName
	if displayName == "" {
		displayName = input.Email
	}

	user := &domain.User{
		AccountType:  input.AccountType,
		Email:        input.Email,
		DisplayName:  displayName,
		PasswordHash: string(hash),
		Level:        0,
		CreditScore:  60, // Starting credit score
	}

	if err := s.userRepo.Create(user); err != nil {
		return nil, err
	}

	tokens, err := s.jwt.GeneratePair(user.ID, user.Email, string(user.AccountType))
	if err != nil {
		return nil, fmt.Errorf("generate tokens: %w", err)
	}

	return &AuthOutput{User: *user, Tokens: *tokens}, nil
}

func (s *AuthService) Login(input LoginInput) (*AuthOutput, error) {
	if input.Email == "" || input.Password == "" {
		return nil, errors.New("email and password are required")
	}

	user, err := s.userRepo.FindByEmail(input.Email)
	if err != nil {
		return nil, errors.New("invalid email or password")
	}

	if err := bcrypt.CompareHashAndPassword([]byte(user.PasswordHash), []byte(input.Password)); err != nil {
		return nil, errors.New("invalid email or password")
	}

	tokens, err := s.jwt.GeneratePair(user.ID, user.Email, string(user.AccountType))
	if err != nil {
		return nil, fmt.Errorf("generate tokens: %w", err)
	}

	return &AuthOutput{User: *user, Tokens: *tokens}, nil
}

// ForgotPassword generates a reset token (simplified — sends via email in production).
func (s *AuthService) ForgotPassword(email string) (string, error) {
	user, err := s.userRepo.FindByEmail(email)
	if err != nil {
		// Don't reveal whether email exists
		return "", nil
	}
	// Generate a short-lived token for password reset
	tokens, err := s.jwt.GeneratePair(user.ID, user.Email, string(user.AccountType))
	if err != nil {
		return "", err
	}
	return tokens.AccessToken, nil
}

// ResetPassword verifies the reset token and updates the password.
func (s *AuthService) ResetPassword(token, newPassword string) error {
	claims, err := s.jwt.ValidateAccess(token)
	if err != nil {
		return fmt.Errorf("invalid or expired reset token")
	}
	if len(newPassword) < 8 {
		return errors.New("password must be at least 8 characters")
	}

	user, err := s.userRepo.FindByID(claims.UserID)
	if err != nil {
		return fmt.Errorf("user not found")
	}

	hash, err := bcrypt.GenerateFromPassword([]byte(newPassword), bcrypt.DefaultCost)
	if err != nil {
		return fmt.Errorf("hash password: %w", err)
	}

	if err := s.userRepo.UpdatePassword(user.ID, string(hash)); err != nil {
		return fmt.Errorf("update password: %w", err)
	}
	return nil
}

func (s *AuthService) RefreshToken(refreshToken string) (*auth.TokenPair, error) {
	claims, err := s.jwt.ValidateRefresh(refreshToken)
	if err != nil {
		return nil, fmt.Errorf("invalid refresh token: %w", err)
	}

	// Verify user still exists
	_, err = s.userRepo.FindByID(claims.UserID)
	if err != nil {
		return nil, fmt.Errorf("user not found: %w", err)
	}

	return s.jwt.GeneratePair(claims.UserID, claims.Email, claims.AccountType)
}
