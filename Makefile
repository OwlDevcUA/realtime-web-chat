.PHONY: help up down build logs clean restart db-migrate frontend-dev backend-dev

up: 
	docker-compose up -d

down: 
	docker-compose down

build:
	docker-compose build

logs: 
	docker-compose logs -f

logs-frontend: 
	docker-compose logs -f chat-frontend

logs-backend: 
	docker-compose logs -f chat-backend

logs-db:
	docker-compose logs -f chat-db

clean: 
	docker-compose down -v
	docker-compose rm -f
	docker system prune -f

clean-db: 
	docker-compose down
	docker volume rm chat-setup_chat-db-data 2>/dev/null || true
	docker-compose up -d chat-db

restart: 
	docker-compose restart

db-migrate: 
	docker-compose exec chat-backend npm run migration:run

db: 
	docker-compose exec chat-db psql -U chat_user -d chat_db

frontend-dev-local: 
	cd frontend && npm run dev

backend-dev-local: 
	cd backend && npm start

install:
	cd frontend && npm install
	cd backend && npm install
