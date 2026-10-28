CERT_DIR = infra/traefik/certs

certs: $(CERT_DIR)/localhost.crt

$(CERT_DIR)/localhost.crt:
	mkdir -p $(CERT_DIR)
	openssl req -x509 -nodes -newkey rsa:2048 -days 365 \
		-keyout $(CERT_DIR)/localhost.key -out $(CERT_DIR)/localhost.crt \
		-subj "/CN=localhost" -addext "subjectAltName=DNS:localhost,IP:127.0.0.1"

up: certs
	docker compose up -d

down:
	docker compose down

build: certs
	docker compose up -d --build

reset:
	docker compose down -v
	@make build
	@until docker compose exec -T db pg_isready -U admin; do sleep 1; done

destroy:
	@make down
	docker rm -f $(docker ps -aq) 2>/dev/null; docker system prune -a --volumes -f

psql:
	docker compose exec db psql -U admin -d tawjih
