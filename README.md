NodeApp Observability Project
=============================

This project demonstrates an observability setup for a sample Node.js application using Prometheus, Grafana, Loki, Promtail, and Jaeger.

Project Structure
-----------------
Project2/
├── app/                # Node.js app
│   └── logs/           # Application logs
├── prometheus/
│   └── prometheus.yml  # Prometheus config
├── grafana/
│   ├── dashboards/     # Grafana dashboards
│   └── provisioning/   # Grafana provisioning files
├── loki/
│   ├── config.yaml     # Loki config
│   ├── wal/            # Loki WAL directory
│   ├── index/          # Loki index directory
│   ├── chunks/         # Loki chunks directory
│   └── cache/          # Loki cache directory
├── promtail/
│   └── promtail.yaml   # Promtail config
└── docker-compose.yml  # Docker Compose setup

Running the Project
-------------------
1. Start all containers:
   docker-compose up -d

2. Check running containers:
   docker ps

Accessing Services
-----------------
- NodeApp:      http://localhost:3001
- Grafana:      http://localhost:3000
- Prometheus:   http://localhost:9090
- Loki:         http://localhost:3100 (API)
- Jaeger UI:    http://localhost:16686

Testing the Application
-----------------------
Generate sample requests:
1. 50 normal requests:
   for ($i=0; $i -lt 50; $i++) { Invoke-WebRequest http://localhost:3001/ | Out-Null }

2. 10 requests with latency:
   for ($i=0; $i -lt 10; $i++) { Invoke-WebRequest "http://localhost:3001/work?delay=200" | Out-Null }

3. 5 error requests:
   for ($i=0; $i -lt 5; $i++) { Invoke-WebRequest http://localhost:3001/error | Out-Null }

Grafana Dashboards
-----------------
- Import JSON dashboards for:
  1. HTTP Request Count
  2. Request Latency (ms)
  3. App Logs

Prometheus Queries
-----------------
- Query `http_requests_total` for request counts
- Query `http_request_duration_seconds` for request latency

Notes
-----
- Ensure Loki is running before starting Promtail.
- All directories (wal, index, chunks, cache) must exist with proper permissions for Loki.
- Grafana credentials: admin / admin
