import { Router } from 'express';
import db from '../db.js';
import logger from '../logger.js';
import { parsePagination } from '../utils/pagination.js';

const router = Router();

function serializeDispute(row) {
  const toIso = (value) => (value instanceof Date ? value.toISOString() : value);
  return {
    id: row.id,
    merchant_id: row.merchant_id,
    case_reference: row.case_reference,
    status: row.status,
    reason_code: row.reason_code,
    amount: row.amount,
    currency: row.currency,
    opened_at: toIso(row.opened_at),
    closed_at: toIso(row.closed_at),
    processor_file_id: row.processor_file_id,
    created_at: toIso(row.created_at),
    updated_at: toIso(row.updated_at),
  };
}

router.get('/', async (req, res, next) => {
  const merchantId = req.query.merchant_id;
  const status = req.query.status;

  if (!merchantId) {
    return res.status(400).json({ error: 'merchant_id is required' });
  }

  const { page, limit, offset } = parsePagination(req.query);

  const filters = ['merchant_id = $1'];
  const params = [merchantId];

  if (status) {
    params.push(status);
    filters.push(`status = $${params.length}`);
  }

  const where = filters.length ? `WHERE ${filters.join(' AND ')}` : '';

  try {
    const countResult = await db.query(
      `SELECT COUNT(*)::int AS total FROM disputes ${where}`,
      params,
    );

    const dataParams = [...params, limit, offset];
    const limitIndex = params.length + 1;
    const offsetIndex = params.length + 2;

    const dataResult = await db.query(
      `SELECT id, merchant_id, case_reference, status, reason_code, amount, currency, opened_at, closed_at,
              processor_file_id, created_at, updated_at
         FROM disputes
        ${where}
        ORDER BY opened_at DESC NULLS LAST, created_at DESC
        LIMIT $${limitIndex} OFFSET $${offsetIndex}`,
      dataParams,
    );

    res.json({
      items: dataResult.rows.map(serializeDispute),
      page,
      limit,
      total: countResult.rows[0]?.total ?? 0,
    });
  } catch (err) {
    logger.error({ err, merchantId, status }, 'failed to list disputes');
    next(err);
  }
});

export default router;
