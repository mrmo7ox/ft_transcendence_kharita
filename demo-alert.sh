#!/bin/bash

docker compose down postgres-exporter
sleep 30
docker compose up -d postgres-exporter
sleep 30

docker compose down yabounna-backend
for i in {1..180}; do
  curl -sk -o /dev/null https://localhost:5003/
  sleep 0.5
done
docker compose up -d yabounna-backend
