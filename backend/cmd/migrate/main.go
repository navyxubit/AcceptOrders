package main

import (
	"fmt"
	"log"
	"os"
	"path/filepath"
	"sort"
	"strings"

	"github.com/acceptorders/backend/internal/config"
	"github.com/jmoiron/sqlx"
	_ "github.com/lib/pq"
)

func main() {
	cfg := config.Load()
	db, err := sqlx.Open("postgres", cfg.Database.DSN())
	if err != nil {
		log.Fatalf("DB connect: %v", err)
	}
	defer db.Close()

	if err := db.Ping(); err != nil {
		log.Fatalf("DB ping: %v", err)
	}

	// Find all .up.sql files
	files, _ := filepath.Glob("migrations/*.up.sql")
	sort.Strings(files)

	for _, f := range files {
		fmt.Printf("Running: %s\n", filepath.Base(f))
		sql, _ := os.ReadFile(f)
		// Split by semicolons and execute each statement
		for _, stmt := range strings.Split(string(sql), ";") {
			stmt = strings.TrimSpace(stmt)
			if stmt == "" || strings.HasPrefix(stmt, "--") {
				continue
			}
			if _, err := db.Exec(stmt); err != nil {
				// Table already exists is OK
				if strings.Contains(err.Error(), "already exists") {
					fmt.Printf("  (already exists, skipping)\n")
					continue
				}
				fmt.Printf("  WARN: %v\n", err)
			}
		}
	}

	fmt.Println("\nAll migrations complete.")
}
