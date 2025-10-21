import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { config as loadEnv } from 'dotenv';

loadEnv();

const serviceRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const defaultOpenApiSpecPath = path.resolve(serviceRoot, '../../openapi/reporting.yaml');

const {
  PORT = '3002',
  DATABASE_URL,
  JWKS_URL,
  AUTH_AUDIENCE,
  AUTH_ISSUER,
  AUTH_DISABLED = 'false',
  REPORTING_ALLOWED_ROLES = 'reporting.read reporting.admin',
  PAGE_LIMIT_MAX = '500',
  DEFAULT_PAGE_LIMIT = '50',
  OPENAPI_SPEC_PATH,
  LOG_LEVEL = 'info',
} = process.env;

if (!DATABASE_URL) {
  throw new Error('DATABASE_URL env var must be set for reporting-svc');
}

const reportingAllowedRoles = REPORTING_ALLOWED_ROLES.split(/[,\s]+/).map((role) => role.trim()).filter(Boolean);

export default {
  port: Number.parseInt(PORT, 10),
  databaseUrl: DATABASE_URL,
  jwksUrl: JWKS_URL,
  authAudience: AUTH_AUDIENCE,
  authIssuer: AUTH_ISSUER,
  authDisabled: AUTH_DISABLED.toLowerCase() === 'true',
  reportingAllowedRoles,
  defaultPageLimit: Number.parseInt(DEFAULT_PAGE_LIMIT, 10) || 50,
  pageLimitMax: Number.parseInt(PAGE_LIMIT_MAX, 10) || 500,
  openApiSpecPath: OPENAPI_SPEC_PATH ? path.resolve(OPENAPI_SPEC_PATH) : defaultOpenApiSpecPath,
  logLevel: LOG_LEVEL,
};
