up:
	docker compose up -d

down:
	docker compose down

build:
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

#---------------------moel-oua-----------------------
SHELL := /bin/bash
.PHONY: moel-oua-install moel-oua
moel-oua-install:
	python3 -m venv ~/goinfre/globalenv
	source ~/goinfre/globalenv/bin/activate && npm install --prefix ./frontend/

moel-oua:
	~/goinfre/globalenv/bin/python3 moel-oua/backend/moel-oua & \
	npm run dev --prefix ./frontend/ & \
	wait