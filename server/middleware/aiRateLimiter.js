/**
 * In-memory sliding window rate limiter for the AI Assistant endpoint.
 * Prevents automated abuse, DoS, and cost spikes while keeping zero external dependencies.
 */

const WINDOW_MS = 60 * 1000; // 1 minute window
const MAX_REQUESTS = 30; // 30 requests per minute per IP / user

const ipHits = new Map();

// Periodic cleanup of stale IP records every 5 minutes to prevent memory leaks
const cleanupTimer = setInterval(() => {
  const now = Date.now();
  for (const [key, timestamps] of ipHits.entries()) {
    const valid = timestamps.filter((t) => now - t < WINDOW_MS);
    if (valid.length === 0) {
      ipHits.delete(key);
    } else {
      ipHits.set(key, valid);
    }
  }
}, 5 * 60 * 1000);
if (typeof cleanupTimer.unref === 'function') {
  cleanupTimer.unref();
}

const aiRateLimiter = (req, res, next) => {
  // Use authenticated user ID if present, otherwise client IP
  const clientKey = req.user?._id
    ? `user_${req.user._id}`
    : `ip_${req.ip || req.connection?.remoteAddress || 'unknown'}`;

  const now = Date.now();
  const timestamps = ipHits.get(clientKey) || [];

  // Filter timestamps within current window
  const recent = timestamps.filter((t) => now - t < WINDOW_MS);

  if (recent.length >= MAX_REQUESTS) {
    const oldest = recent[0];
    const retryAfterSeconds = Math.ceil((oldest + WINDOW_MS - now) / 1000);

    res.setHeader('Retry-After', retryAfterSeconds);
    return res.status(429).json({
      success: false,
      code: 'RATE_LIMIT_EXCEEDED',
      message: 'Too many assistant requests. Please wait a moment before asking again.',
      retryAfterSeconds,
    });
  }

  recent.push(now);
  ipHits.set(clientKey, recent);

  res.setHeader('X-RateLimit-Limit', MAX_REQUESTS);
  res.setHeader('X-RateLimit-Remaining', Math.max(0, MAX_REQUESTS - recent.length));

  next();
};

module.exports = aiRateLimiter;
