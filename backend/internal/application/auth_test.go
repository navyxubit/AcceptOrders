package application_test

import (
	"testing"

	"github.com/acceptorders/backend/internal/application"
	"github.com/acceptorders/backend/internal/config"
	"github.com/acceptorders/backend/internal/domain"
	"github.com/acceptorders/backend/internal/infrastructure/auth"
)

// mockUserRepo implements domain.UserRepository for testing.
type mockUserRepo struct {
	users map[string]*domain.User
}

func newMockUserRepo() *mockUserRepo {
	return &mockUserRepo{users: make(map[string]*domain.User)}
}

func (m *mockUserRepo) Create(user *domain.User) error {
	if _, exists := m.users[user.Email]; exists {
		return domain.ErrEmailExists
	}
	user.ID = int64(len(m.users) + 1)
	m.users[user.Email] = user
	return nil
}

func (m *mockUserRepo) FindByID(id int64) (*domain.User, error) {
	for _, u := range m.users {
		if u.ID == id {
			return u, nil
		}
	}
	return nil, domain.ErrNotFound
}

func (m *mockUserRepo) FindByEmail(email string) (*domain.User, error) {
	if u, ok := m.users[email]; ok {
		return u, nil
	}
	return nil, domain.ErrNotFound
}

func (m *mockUserRepo) UpdatePassword(id int64, passwordHash string) error {
	for _, u := range m.users {
		if u.ID == id {
			u.PasswordHash = passwordHash
			return nil
		}
	}
	return domain.ErrNotFound
}

func setupAuthService() (*application.AuthService, *mockUserRepo) {
	repo := newMockUserRepo()
	jwt := auth.NewJWTManager(config.JWTConfig{
		AccessSecret:  "test-access-secret",
		RefreshSecret: "test-refresh-secret",
		AccessTTL:     15 * 60 * 1e9, // 15 min in nanoseconds
		RefreshTTL:    7 * 24 * 60 * 60 * 1e9, // 7 days
	})
	svc := application.NewAuthService(repo, jwt)
	return svc, repo
}

func TestRegister_Success(t *testing.T) {
	svc, _ := setupAuthService()

	input := application.RegisterInput{
		AccountType: domain.AccountFreelancer,
		Email:       "test@example.com",
		Password:    "TestPass123",
	}

	output, err := svc.Register(input)
	if err != nil {
		t.Fatalf("expected no error, got: %v", err)
	}
	if output.User.Email != input.Email {
		t.Errorf("expected email %s, got %s", input.Email, output.User.Email)
	}
	if output.Tokens.AccessToken == "" {
		t.Error("expected access token, got empty")
	}
	if output.Tokens.RefreshToken == "" {
		t.Error("expected refresh token, got empty")
	}
	if output.User.Level != 0 {
		t.Errorf("expected level 0, got %d", output.User.Level)
	}
	if output.User.CreditScore != 60 {
		t.Errorf("expected credit score 60, got %d", output.User.CreditScore)
	}
}

func TestRegister_DuplicateEmail(t *testing.T) {
	svc, _ := setupAuthService()

	input := application.RegisterInput{
		AccountType: domain.AccountFreelancer,
		Email:       "dup@example.com",
		Password:    "TestPass123",
	}

	_, err := svc.Register(input)
	if err != nil {
		t.Fatalf("first registration should succeed: %v", err)
	}

	_, err = svc.Register(input)
	if err == nil {
		t.Fatal("expected error for duplicate email, got nil")
	}
}

func TestRegister_ShortPassword(t *testing.T) {
	svc, _ := setupAuthService()

	input := application.RegisterInput{
		AccountType: domain.AccountFreelancer,
		Email:       "short@example.com",
		Password:    "Abc1",
	}

	_, err := svc.Register(input)
	if err == nil {
		t.Fatal("expected error for short password, got nil")
	}
}

func TestRegister_InvalidAccountType(t *testing.T) {
	svc, _ := setupAuthService()

	input := application.RegisterInput{
		AccountType: "INVALID",
		Email:       "bad@example.com",
		Password:    "TestPass123",
	}

	_, err := svc.Register(input)
	if err == nil {
		t.Fatal("expected error for invalid account type, got nil")
	}
}

func TestLogin_Success(t *testing.T) {
	svc, _ := setupAuthService()

	// Register first
	_, err := svc.Register(application.RegisterInput{
		AccountType: domain.AccountFreelancer,
		Email:       "login@example.com",
		Password:    "TestPass123",
	})
	if err != nil {
		t.Fatalf("register failed: %v", err)
	}

	// Login
	output, err := svc.Login(application.LoginInput{
		Email:    "login@example.com",
		Password: "TestPass123",
	})
	if err != nil {
		t.Fatalf("login failed: %v", err)
	}
	if output.Tokens.AccessToken == "" {
		t.Error("expected access token")
	}
}

func TestLogin_WrongPassword(t *testing.T) {
	svc, _ := setupAuthService()

	_, err := svc.Register(application.RegisterInput{
		AccountType: domain.AccountFreelancer,
		Email:       "wrong@example.com",
		Password:    "TestPass123",
	})
	if err != nil {
		t.Fatalf("register failed: %v", err)
	}

	_, err = svc.Login(application.LoginInput{
		Email:    "wrong@example.com",
		Password: "WrongPassword",
	})
	if err == nil {
		t.Fatal("expected error for wrong password")
	}
}

func TestLogin_NonexistentUser(t *testing.T) {
	svc, _ := setupAuthService()

	_, err := svc.Login(application.LoginInput{
		Email:    "nobody@example.com",
		Password: "Anything",
	})
	if err == nil {
		t.Fatal("expected error for nonexistent user")
	}
}

func TestRefreshToken_Success(t *testing.T) {
	svc, _ := setupAuthService()

	output, err := svc.Register(application.RegisterInput{
		AccountType: domain.AccountFreelancer,
		Email:       "refresh@example.com",
		Password:    "TestPass123",
	})
	if err != nil {
		t.Fatalf("register failed: %v", err)
	}

	newTokens, err := svc.RefreshToken(output.Tokens.RefreshToken)
	if err != nil {
		t.Fatalf("refresh failed: %v", err)
	}
	if newTokens.AccessToken == "" {
		t.Error("expected new access token")
	}
}

func TestRefreshToken_InvalidToken(t *testing.T) {
	svc, _ := setupAuthService()

	_, err := svc.RefreshToken("invalid-token")
	if err == nil {
		t.Fatal("expected error for invalid refresh token")
	}
}
