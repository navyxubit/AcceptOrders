package domain

import "time"

type AccountType string

const (
	AccountEmployer   AccountType = "EMPLOYER"
	AccountFreelancer AccountType = "FREELANCER"
)

type User struct {
	ID          int64       `json:"id" db:"id"`
	AccountType AccountType `json:"account_type" db:"account_type"`
	Email       string      `json:"email" db:"email"`
	DisplayName string      `json:"display_name,omitempty" db:"display_name"`
	PasswordHash string     `json:"-" db:"password_hash"`
	AvatarURL   *string     `json:"avatar_url,omitempty" db:"avatar_url"`
	Bio         *string     `json:"bio,omitempty" db:"bio"`
	Location    *string     `json:"location,omitempty" db:"location"`
	Languages   []string    `json:"languages,omitempty" db:"languages"`
	Verified    bool        `json:"verified" db:"verified"`
	Level       int         `json:"level" db:"level"`
	CreditScore int         `json:"credit_score" db:"credit_score"`
	CreatedAt   time.Time   `json:"created_at" db:"created_at"`
	UpdatedAt   time.Time   `json:"updated_at" db:"updated_at"`
}

type UserRepository interface {
	Create(user *User) error
	FindByID(id int64) (*User, error)
	FindByEmail(email string) (*User, error)
	UpdatePassword(id int64, passwordHash string) error
}
