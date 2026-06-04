package config

import (
	"fmt"
	"os"
	"time"

	"github.com/spf13/viper"
)

type Config struct {
	Server   ServerConfig
	Database DatabaseConfig
	JWT      JWTConfig
}

type ServerConfig struct {
	Port         string
	ReadTimeout  time.Duration
	WriteTimeout time.Duration
}

type DatabaseConfig struct {
	Host     string
	Port     string
	User     string
	Password string
	DBName   string
	SSLMode  string
}

func (d DatabaseConfig) DSN() string {
	return fmt.Sprintf(
		"host=%s port=%s user=%s password=%s dbname=%s sslmode=%s",
		d.Host, d.Port, d.User, d.Password, d.DBName, d.SSLMode,
	)
}

type JWTConfig struct {
	AccessSecret  string
	RefreshSecret string
	AccessTTL     time.Duration
	RefreshTTL    time.Duration
}

func Load() *Config {
	// Try to load .env from backend directory
	viper.SetConfigFile(".env")
	viper.SetConfigType("env")
	if err := viper.ReadInConfig(); err != nil {
		// Try parent directory (when running from cmd/server/)
		viper.SetConfigFile("../../.env")
		_ = viper.ReadInConfig()
	}

	viper.SetDefault("SERVER_PORT", "8080")
	viper.SetDefault("SERVER_READ_TIMEOUT", "10s")
	viper.SetDefault("SERVER_WRITE_TIMEOUT", "30s")

	viper.SetDefault("DB_HOST", "localhost")
	viper.SetDefault("DB_PORT", "5432")
	viper.SetDefault("DB_USER", "acceptorders")
	viper.SetDefault("DB_PASSWORD", "acceptorders_dev")
	viper.SetDefault("DB_NAME", "acceptorders")
	viper.SetDefault("DB_SSLMODE", "disable")

	viper.SetDefault("JWT_ACCESS_SECRET", "dev-access-secret-change-in-production")
	viper.SetDefault("JWT_REFRESH_SECRET", "dev-refresh-secret-change-in-production")
	viper.SetDefault("JWT_ACCESS_TTL", "15m")
	viper.SetDefault("JWT_REFRESH_TTL", "168h") // 7 days

	viper.AutomaticEnv()

	return &Config{
		Server: ServerConfig{
			Port:         getEnv("SERVER_PORT"),
			ReadTimeout:  getDuration("SERVER_READ_TIMEOUT"),
			WriteTimeout: getDuration("SERVER_WRITE_TIMEOUT"),
		},
		Database: DatabaseConfig{
			Host:     getEnv("DB_HOST"),
			Port:     getEnv("DB_PORT"),
			User:     getEnv("DB_USER"),
			Password: getEnv("DB_PASSWORD"),
			DBName:   getEnv("DB_NAME"),
			SSLMode:  getEnv("DB_SSLMODE"),
		},
		JWT: JWTConfig{
			AccessSecret:  getEnv("JWT_ACCESS_SECRET"),
			RefreshSecret: getEnv("JWT_REFRESH_SECRET"),
			AccessTTL:     getDuration("JWT_ACCESS_TTL"),
			RefreshTTL:    getDuration("JWT_REFRESH_TTL"),
		},
	}
}

func getEnv(key string) string {
	return viper.GetString(key)
}

func getDuration(key string) time.Duration {
	d, err := time.ParseDuration(viper.GetString(key))
	if err != nil {
		fmt.Fprintf(os.Stderr, "WARN: invalid duration for %s: %v, using 1h\n", key, err)
		return time.Hour
	}
	return d
}
