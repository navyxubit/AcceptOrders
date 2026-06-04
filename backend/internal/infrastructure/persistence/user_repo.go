package persistence

import (
	"database/sql"
	"fmt"

	"github.com/acceptorders/backend/internal/domain"
	"github.com/jmoiron/sqlx"
	"github.com/lib/pq"
)

type UserRepository struct {
	db *sqlx.DB
}

func NewUserRepository(db *sqlx.DB) *UserRepository {
	return &UserRepository{db: db}
}

var _ domain.UserRepository = (*UserRepository)(nil)

func (r *UserRepository) Create(user *domain.User) error {
	query := `
		INSERT INTO users (account_type, email, display_name, password_hash, languages, verified, level, credit_score)
		VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
		RETURNING id, created_at, updated_at
	`
	languages := pq.StringArray(user.Languages)
	if languages == nil {
		languages = pq.StringArray{}
	}

	err := r.db.QueryRow(
		query,
		user.AccountType,
		user.Email,
		user.DisplayName,
		user.PasswordHash,
		languages,
		user.Verified,
		user.Level,
		user.CreditScore,
	).Scan(&user.ID, &user.CreatedAt, &user.UpdatedAt)

	if err != nil {
		if pqErr, ok := err.(*pq.Error); ok && pqErr.Code == "23505" {
			return fmt.Errorf("email already registered")
		}
		return fmt.Errorf("create user: %w", err)
	}
	return nil
}

func (r *UserRepository) FindByID(id int64) (*domain.User, error) {
	user := &domain.User{}
	query := `SELECT * FROM users WHERE id = $1 AND deleted_at IS NULL`

	var languages pq.StringArray
	err := r.db.QueryRow(query, id).Scan(
		&user.ID, &user.AccountType, &user.Email,
		&user.DisplayName, &user.PasswordHash, &user.AvatarURL,
		&user.Bio, &user.Location, &languages,
		&user.Verified, &user.Level, &user.CreditScore,
		&user.CreatedAt, &user.UpdatedAt,
		sql.NullTime{}, // deleted_at
	)
	if err == sql.ErrNoRows {
		return nil, fmt.Errorf("user not found")
	}
	if err != nil {
		return nil, fmt.Errorf("find user: %w", err)
	}
	user.Languages = []string(languages)
	return user, nil
}

func (r *UserRepository) UpdatePassword(id int64, passwordHash string) error {
	result, err := r.db.Exec(
		"UPDATE users SET password_hash = $1, updated_at = NOW() WHERE id = $2",
		passwordHash, id,
	)
	if err != nil {
		return fmt.Errorf("update password: %w", err)
	}
	rows, _ := result.RowsAffected()
	if rows == 0 {
		return fmt.Errorf("user not found")
	}
	return nil
}

func (r *UserRepository) FindByEmail(email string) (*domain.User, error) {
	user := &domain.User{}
	query := `SELECT * FROM users WHERE email = $1 AND deleted_at IS NULL`

	var languages pq.StringArray
	err := r.db.QueryRow(query, email).Scan(
		&user.ID, &user.AccountType, &user.Email,
		&user.DisplayName, &user.PasswordHash, &user.AvatarURL,
		&user.Bio, &user.Location, &languages,
		&user.Verified, &user.Level, &user.CreditScore,
		&user.CreatedAt, &user.UpdatedAt,
		sql.NullTime{},
	)
	if err == sql.ErrNoRows {
		return nil, fmt.Errorf("user not found")
	}
	if err != nil {
		return nil, fmt.Errorf("find user by email: %w", err)
	}
	user.Languages = []string(languages)
	return user, nil
}
