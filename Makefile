.PHONY: help up down build logs shell-backend shell-frontend shell-db clean install dev prod

help: ## Show this help message
	@echo 'Usage: make [target]'
	@echo ''
	@echo 'Available targets:'
	@awk 'BEGIN {FS = ":.*?## "} /^[a-zA-Z_-]+:.*?## / {printf "  %-15s %s\n", $$1, $$2}' $(MAKEFILE_LIST)

up: ## Start all services (development mode)
	docker-compose up -d

down: ## Stop all services
	docker-compose down

build: ## Build all Docker images
	docker-compose build

rebuild: ## Rebuild all images without cache
	docker-compose build --no-cache

logs: ## View logs from all services
	docker-compose logs -f

logs-backend: ## View backend logs
	docker-compose logs -f backend

logs-frontend: ## View frontend logs
	docker-compose logs -f frontend

logs-db: ## View database logs
	docker-compose logs -f postgres

shell-backend: ## Open shell in backend container
	docker-compose exec backend sh

shell-frontend: ## Open shell in frontend container
	docker-compose exec frontend sh

shell-db: ## Open PostgreSQL shell
	docker-compose exec postgres psql -U atlas -d atlas_dev

install: ## Install dependencies in all containers
	docker-compose run --rm backend npm install
	docker-compose run --rm frontend npm install

dev: up ## Start development environment
	@echo "Development environment started!"
	@echo "Backend API: http://localhost:3000"
	@echo "Frontend UI: http://localhost:5173"
	@echo "PostgreSQL: localhost:5432"

clean: ## Remove all containers, volumes, and images
	docker-compose down -v --rmi all

restart: down up ## Restart all services

ps: ## Show running containers
	docker-compose ps

migrate: ## Run database migrations
	docker-compose exec backend npm run migration:run

migrate-revert: ## Revert last migration
	docker-compose exec backend npm run migration:revert

migrate-generate: ## Generate new migration (use NAME=migration_name)
	docker-compose exec backend npm run migration:generate -- -n $(NAME)

test-backend: ## Run backend tests
	docker-compose exec backend npm test

test-frontend: ## Run frontend tests
	docker-compose exec frontend npm test
