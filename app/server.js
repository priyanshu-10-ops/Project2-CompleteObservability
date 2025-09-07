const express = require('express');
const client = require('prom-client');
const pino = require('pino');
const logger = pino();

// OpenTelemetry setup
const { NodeSDK } = require('@opentelemetry/sdk-node');
const { getNodeAutoInstrumentations } = require('@opentelemetry/auto-instrumentations-node');
const { OTLPTraceExporter } = require('@opentelemetry/exporter-trace-otlp-http');

const traceExporter = new OTLPTraceExporter({
  url: process.env.OTEL_EXPORTER_OTLP_ENDPOINT || 'http://localhost:4318/v1/traces'
});

const sdk = new NodeSDK({
  traceExporter,
  instrumentations: [getNodeAutoInstrumentations()]
});

sdk.start();

// Express app
const app = express();
const PORT = process.env.PORT || 3000;

// Prometheus metrics
const register = new client.Registry();
client.collectDefaultMetrics({ register });

const httpRequestCounter = new client.Counter({
  name: 'http_requests_total',
  help: 'Total HTTP requests',
  labelNames: ['method', 'route', 'status']
});
register.registerMetric(httpRequestCounter);

const httpRequestDuration = new client.Histogram({
  name: 'http_request_duration_ms',
  help: 'Duration of HTTP requests in ms',
  labelNames: ['method', 'route', 'status'],
  buckets: [50, 100, 200, 300, 400, 500, 1000, 2000]
});
register.registerMetric(httpRequestDuration);

// Middleware to log + count metrics
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    httpRequestCounter.labels(req.method, req.path, res.statusCode).inc();
    httpRequestDuration.labels(req.method, req.path, res.statusCode).observe(duration);

    logger.info({
      method: req.method,
      route: req.path,
      status: res.statusCode,
      duration: duration
    });
  });
  next();
});

// Routes
app.get('/', (req, res) => {
  res.send('Hello from Node.js Observability App!');
});

app.get('/work', (req, res) => {
  const delay = parseInt(req.query.delay) || 100;
  setTimeout(() => res.send(`Work done after ${delay}ms`), delay);
});

app.get('/error', (req, res) => {
  res.status(500).send('Simulated error!');
});

// Metrics endpoint
app.get('/metrics', async (req, res) => {
  res.set('Content-Type', register.contentType);
  res.end(await register.metrics());
});

app.listen(PORT, () => {
  logger.info(`App running on port ${PORT}`);
});
