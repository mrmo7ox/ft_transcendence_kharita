up:
	docker-compose up -d

down:
	docker-compose down

build:
	docker-compose up -d --build 

populate:
	docker-compose exec migrator node migrate.js
	docker-compose exec migrator node seed.js

reset:
	docker-compose down -v
	@make build
	@until docker-compose exec -T db pg_isready -U admin; do sleep 1; done
	@make populate

destroy:
	@make down
	docker rm -f $(docker ps -aq) 2>/dev/null; docker system prune -a --volumes -f

psql:
	docker-compose exec db psql -U admin -d tawjih