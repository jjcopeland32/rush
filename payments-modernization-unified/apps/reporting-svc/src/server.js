import fs from 'node:fs/promises';
import express from 'express';
import OpenApiValidator from 'express-openapi-validator';
import config from './config.js';
import logger from './logger.js';
import authenticate from './auth.js';
import settlementsRouter from './routes/settlements.js';
import disputesRouter from './routes/disputes.js';

await fs.access(config.openApiSpecPath).catch((err) => {
  logger.error({ err, path: config.openApiSpecPath }, 'unable to read OpenAPI spec');
  throw err;
});

const app = express();

app.use(express.json({ limit: '1mb' }));

app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    logger.info({
      method: req.method,
      path: req.path,
      status: res.statusCode,
      duration_ms: Date.now() - start,
      user: req.user?.sub,
    }, 'request completed');
  });
  next();
});

app.get('/healthz', (_req, res) => {
  res.json({ status: 'ok' });
});

app.get('/openapi.yaml', (_req, res, next) => {
  res.sendFile(config.openApiSpecPath, (err) => {
    if (err) {
      next(err);
    }
  });
});

await new OpenApiValidator({
  apiSpec: config.openApiSpecPath,
  validateRequests: true,
  validateResponses: false,
  validateSecurity: false,
}).install(app);

app.use('/v1', authenticate);
app.use('/v1/settlements', settlementsRouter);
app.use('/v1/disputes', disputesRouter);

app.use((err, _req, res, _next) => {
  if (err.status && err.errors) {
    logger.warn({ err: err.message, details: err.errors }, 'request validation failed');
    return res.status(err.status).json({ error: err.message, details: err.errors });
  }

  if (err.status) {
    logger.warn({ err: err.message }, 'request error');
    return res.status(err.status).json({ error: err.message });
  }

  logger.error({ err }, 'unexpected error');
  return res.status(500).json({ error: 'internal_server_error' });
});

app.listen(config.port, () => {
  logger.info({ port: config.port }, 'reporting-svc listening');
});
