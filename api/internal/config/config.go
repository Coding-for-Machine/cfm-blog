// internal/config/config.go
package config

import (
	"os"
)

type Config struct {
	ServerPort  string
	DatabaseURL string
	Environment string
}

// Load reads configuration from environment variables.
// Falls back to defaults suitable for local development.
func Load() *Config {
	return &Config{
		ServerPort:  getEnv("SERVER_PORT", "3000"),
		DatabaseURL: getEnv("DATABASE_URL", "postgres://admin:SuperSecurePassword123@localhost:5432/django_db?sslmode=disable"),
		Environment: getEnv("ENVIRONMENT", "development"),
	}
}

func getEnv(key, fallback string) string {
	if value, exists := os.LookupEnv(key); exists {
		return value
	}
	return fallback
}
