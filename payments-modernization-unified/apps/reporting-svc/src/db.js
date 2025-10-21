import { Pool } from 'pg';
import config from './config.js';
import logger from './logger.js';

const pool = new Pool({ connectionString: config.databaseUrl });

pool.on('error', (err) => {
  logger.error({ err }, 'unexpected error from pg pool');
});

export async function query(text, params = []) {
  const start = Date.now();
  try {
    const result = await pool.query(text, params);
    const duration = Date.now() - start;
    logger.debug({ text, duration, rows: result.rowCount }, 'db query');
    return result;
  } catch (err) {
    logger.error({ err, text }, 'db query failed');
    throw err;
  }
}

export async function getClient() {
  return pool.connect();
}

export default {
  query,
  getClient,
};
