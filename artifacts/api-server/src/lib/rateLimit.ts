import rateLimit from "express-rate-limit";

/**
 * For /auth/login and /auth/register — protects against credential
 * stuffing / brute-force attempts. Keyed by IP (express-rate-limit's
 * default), which is coarse but reasonable for a single-instance
 * deployment; revisit if this ever runs behind multiple instances without
 * a shared store.
 */
export const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many attempts. Please try again later." },
});

/**
 * For endpoints that call the LLM on every request (symptom analysis,
 * health tips, AI assistant messages). These have real per-request cost and
 * no caching, so an unthrottled public endpoint is a direct cost/abuse
 * risk, not just a performance concern.
 */
export const aiRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many AI requests. Please slow down and try again shortly." },
});
