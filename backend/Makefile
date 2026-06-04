.PHONY: run build lint test migrate-up migrate-down wire clean

APP_NAME := acceptorders-server

run:
	@echo "Starting server..."
	go run ./cmd/server/

build:
	@echo "Building $(APP_NAME)..."
	go build -o bin/$(APP_NAME) ./cmd/server/

lint:
	golangci-lint run ./... 2>/dev/null || echo "golangci-lint not installed, skipping"

test:
	go test ./... -v -count=1

wire:
	(cd "$(dir $(realpath $(lastword $(MAKEFILE_LIST))))" && GOPROXY=https://goproxy.cn,direct $$(go env GOPATH)/bin/wire ./internal/)

migrate-up:
	@echo "Running migrations up..."
	migrate -path migrations -database "postgres://acceptorders:acceptorders_dev@localhost:5432/acceptorders?sslmode=disable" up

migrate-down:
	@echo "Running migrations down..."
	migrate -path migrations -database "postgres://acceptorders:acceptorders_dev@localhost:5432/acceptorders?sslmode=disable" down

clean:
	rm -rf bin/
