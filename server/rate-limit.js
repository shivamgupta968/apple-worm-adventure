export function createRateLimiter({windowMs, max, now=Date.now, maxKeys=10000}={}) {
  if (!Number.isFinite(windowMs) || windowMs <= 0 || !Number.isInteger(max) || max < 1) {
    throw new TypeError('windowMs must be positive and max must be a positive integer');
  }
  const buckets = new Map();
  return function rateLimit(req, res, next) {
    const current = now();
    const key = String(req.ip || req.socket?.remoteAddress || 'unknown');
    let bucket = buckets.get(key);
    if (!bucket || current >= bucket.resetAt) {
      if (!bucket && buckets.size >= maxKeys) {
        for (const [id, value] of buckets) if (current >= value.resetAt) buckets.delete(id);
      }
      const safeKey = !bucket && buckets.size >= maxKeys ? '__overflow__' : key;
      bucket = buckets.get(safeKey);
      if (!bucket || current >= bucket.resetAt) bucket = {count: 0, resetAt: current + windowMs};
      buckets.set(safeKey, bucket);
    }
    bucket.count += 1;
    if (bucket.count > max) {
      const retryAfter = Math.max(1, Math.ceil((bucket.resetAt - current) / 1000));
      res.set('Retry-After', String(retryAfter));
      return res.status(429).json({message: 'Too many requests. Please try again later.'});
    }
    next();
  };
}
