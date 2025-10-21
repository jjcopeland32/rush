import config from '../config.js';

export function parsePagination({ page: rawPage, limit: rawLimit }) {
  const page = Number.parseInt(rawPage, 10);
  const limit = Number.parseInt(rawLimit, 10);

  const safePage = Number.isFinite(page) && page > 0 ? page : 1;
  const desiredLimit = Number.isFinite(limit) && limit > 0 ? limit : config.defaultPageLimit;
  const safeLimit = Math.min(desiredLimit, config.pageLimitMax);
  const offset = (safePage - 1) * safeLimit;

  return { page: safePage, limit: safeLimit, offset };
}

export default parsePagination;
