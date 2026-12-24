/**
 * Lightweight zero-dependency in-memory sliding-window rate limiter middleware.
 */
export const createRateLimiter = ({
    windowMs = 15 * 60 * 1000,
    max = 30,
    message = "Too many requests. Please try again later.",
    keyGenerator = (req) => req.ip || req.socket?.remoteAddress || "unknown"
} = {}) => {
    const hits = new Map();

    const middleware = (req, res, next) => {
        if (process.env.NODE_ENV === "test" && req.headers["x-enable-rate-limit-test"] !== "true") {
            return next();
        }

        const now = Date.now();
        const rawKey = keyGenerator(req);
        if (rawKey === null || rawKey === undefined || String(rawKey).trim() === "") {
            return next();
        }

        const key = String(rawKey);
        const windowStart = now - windowMs;

        const timestamps = (hits.get(key) || []).filter((ts) => ts > windowStart);

        if (timestamps.length >= max) {
            const oldest = timestamps[0];
            const retryAfterSec = Math.max(1, Math.ceil((oldest + windowMs - now) / 1000));
            res.setHeader("Retry-After", String(retryAfterSec));
            return res.status(429).json({
                success: false,
                message
            });
        }

        timestamps.push(now);
        hits.set(key, timestamps);

        // Opportunistic cleanup to keep memory bounded
        if (hits.size > 5000) {
            for (const [entryKey, entryTimes] of hits.entries()) {
                const active = entryTimes.filter((ts) => ts > windowStart);
                if (active.length === 0) hits.delete(entryKey);
                else hits.set(entryKey, active);
            }
        }

        return next();
    };

    middleware.reset = () => hits.clear();
    return middleware;
};
