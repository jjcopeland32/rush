import { Router } from 'express';
import db from '../db.js';
import logger from '../logger.js';
import { parsePagination } from '../utils/pagination.js';

const router = Router();

function serializeSettlement(row) {
  return {
    id: row.id,
    merchant_id: row.merchant_id,
    business_date: row.business_date,
    batch_id: row.batch_id,
    currency: row.currency,
    gross_amount: row.gross_amount,
    fee_amount: row.fee_amount,
    net_amount: row.net_amount,
    status: row.status,
    processor_trace_id: row.processor_trace_id,
    processor_file_id: row.processor_file_id,
    created_at: row.created_at instanceof Date ? row.created_at.toISOString() : row.created_at,
    updated_at: row.updated_at instanceof Date ? row.updated_at.toISOString() : row.updated_at,
  };
}

router.get('/', async (req, res, next) => {
  const merchantId = req.query.merchant_id;

  if (!merchantId) {
    return res.status(400).json({ error: 'merchant_id is required' });
  }

  const { page, limit, offset } = parsePagination(req.query);

  try {
    const countResult = await db.query(
      'SELECT COUNT(*)::int AS total FROM settlements WHERE merchant_id = $1',
      [merchantId],
    );

    const dataResult = await db.query(
      `SELECT id, merchant_id, business_date, batch_id, currency, gross_amount, fee_amount, net_amount, status,
              processor_trace_id, processor_file_id, created_at, updated_at
         FROM settlements
        WHERE merchant_id = $1
        ORDER BY business_date DESC, created_at DESC
        LIMIT $2 OFFSET $3`,
      [merchantId, limit, offset],
    );

    res.json({
      items: dataResult.rows.map(serializeSettlement),
      page,
      limit,
      total: countResult.rows[0]?.total ?? 0,
    });
  } catch (err) {
    logger.error({ err, merchantId }, 'failed to list settlements');
    next(err);
  }
});

export default router;
