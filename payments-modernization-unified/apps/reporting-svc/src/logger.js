import pino from 'pino';
import config from './config.js';

const logger = pino({
  level: config.logLevel,
  base: { service: 'reporting-svc' },
});

export default logger;
