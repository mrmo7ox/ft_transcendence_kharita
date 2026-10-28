CERT_DIR = ./infra/traefik/certs

up:
	mkdir -p $(CERT_DIR)
	openssl req -x509 -nodes -newkey rsa:2048 -days 365 \
		-keyout $(CERT_DIR)/localhost.key -out $(CERT_DIR)/localhost.crt \
		-subj "/CN=localhost" -addext "subjectAltName=DNS:localhost,IP:127.0.0.1"
	docker compose up -d --wait

down:
	docker compose down

build:
	docker compose up -d --build --wait

reset:
	docker compose down -v
	@make build
	@until docker compose exec -T db pg_isready -U admin; do sleep 1; done

destroy:
	@make down
	docker rm -f $(docker ps -aq) 2>/dev/null; docker system prune -a --volumes -f

psql:
	docker compose exec db psql -U admin -d tawjih
