.PHONY: help install dev build preview lint format clean docker-build docker-up docker-down

help: ## Show this help message
	@echo 'Usage: make [target]'
	@echo ''
	@echo 'Available targets:'
	@awk 'BEGIN {FS = ":.*?## "} /^[a-zA-Z_-]+:.*?## / {printf "  %-15s %s\n", $1, $2}' $(MAKEFILE_LIST)

install: ## Install dependencies
	npm install

dev: ## Run development server
	npm run dev

build: ## Build for production
	npm run build

build-dev: ## Build for development
	npm run build:dev

preview: ## Preview production build
	npm run preview

type-check: ## Check TypeScript types
	npm run type-check

lint: ## Run ESLint
	npm run lint

lint-fix: ## Fix ESLint errors
	npm run lint:fix

format: ## Format code with Prettier
	npm run format

format-check: ## Check code formatting
	npm run format:check

clean: ## Clean build artifacts and cache
	npm run clean
	rm -rf dist

docker-build: ## Build Docker image
	docker build -t chat-frontend:latest .

docker-run: ## Run Docker container
	docker run -d -p 80:80 --name chat-frontend chat-frontend:latest

docker-stop: ## Stop Docker container
	docker stop chat-frontend
	docker rm chat-frontend

docker-compose-up: ## Start with docker-compose
	docker-compose up -d

docker-compose-down: ## Stop docker-compose
	docker-compose down

docker-logs: ## Show Docker logs
	docker logs -f chat-frontend
