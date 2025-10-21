import { createRemoteJWKSet, jwtVerify } from 'jose';
import config from './config.js';
import logger from './logger.js';

let jwks;

function getJwks() {
  if (!jwks) {
    if (!config.jwksUrl) {
      throw new Error('JWKS_URL must be configured when auth is enabled');
    }
    jwks = createRemoteJWKSet(new URL(config.jwksUrl));
  }
  return jwks;
}

function extractRoles(payload) {
  const directRoles = Array.isArray(payload.roles) ? payload.roles : [];
  const scopeRoles = typeof payload.scope === 'string' ? payload.scope.split(' ') : [];
  const realmRoles = Array.isArray(payload.realm_access?.roles) ? payload.realm_access.roles : [];
  const resourceRoles = payload.resource_access
    ? Object.values(payload.resource_access).flatMap((resource) => resource?.roles ?? [])
    : [];

  return Array.from(new Set([...directRoles, ...scopeRoles, ...realmRoles, ...resourceRoles]));
}

export async function authenticate(req, res, next) {
  if (config.authDisabled) {
    if (!req.user) {
      req.user = { sub: 'local-dev', roles: config.reportingAllowedRoles };
    }
    return next();
  }

  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'missing_bearer_token' });
  }

  const token = header.slice(7).trim();

  try {
    const verificationOptions = {};
    if (config.authIssuer) {
      verificationOptions.issuer = config.authIssuer;
    }
    if (config.authAudience) {
      verificationOptions.audience = config.authAudience;
    }
    verificationOptions.clockTolerance = 5;

    const { payload } = await jwtVerify(token, getJwks(), verificationOptions);
    const roles = extractRoles(payload);

    const allowed = config.reportingAllowedRoles.some((role) => roles.includes(role));
    if (!allowed) {
      logger.warn({ sub: payload.sub }, 'jwt missing required role');
      return res.status(403).json({ error: 'forbidden' });
    }

    req.user = {
      sub: payload.sub,
      roles,
    };
    return next();
  } catch (err) {
    logger.warn({ err: err.message }, 'jwt verification failed');
    return res.status(401).json({ error: 'invalid_token' });
  }
}

export default authenticate;
