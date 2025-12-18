.PHONY: up down build clean logs backend frontend

up:
	docker-compose up -d

down:
	docker-compose down

build:
	docker-compose up --build -d

logs:
	docker-compose logs -f

clean:
	docker-compose down -v
	rm -rf data/*

backend:
	cd backend && npm run start:dev

frontend:
	cd frontend && npm run dev
