/**
 * Simple client-side rate limiting for login attempts
 * Note: This is basic protection - server-side rate limiting should also be implemented
 */

const rateLimitStore = {
  attempts: {},
  maxAttempts: 5,
  windowMs: 15 * 60 * 1000 // 15 minutes
};

export function checkRateLimit(identifier) {
  const now = Date.now();
  const record = rateLimitStore.attempts[identifier];

  if (!record) {
    rateLimitStore.attempts[identifier] = {
      count: 1,
      resetTime: now + rateLimitStore.windowMs
    };
    return { allowed: true, remaining: rateLimitStore.maxAttempts - 1 };
  }

  // Reset if window has passed
  if (now > record.resetTime) {
    rateLimitStore.attempts[identifier] = {
      count: 1,
      resetTime: now + rateLimitStore.windowMs
    };
    return { allowed: true, remaining: rateLimitStore.maxAttempts - 1 };
  }

  // Check if limit exceeded
  if (record.count >= rateLimitStore.maxAttempts) {
    const remainingMs = record.resetTime - now;
    return { 
      allowed: false, 
      remaining: 0,
      retryAfter: Math.ceil(remainingMs / 1000) // seconds
    };
  }

  // Increment count
  record.count++;
  return { 
    allowed: true, 
    remaining: rateLimitStore.maxAttempts - record.count 
  };
}

export function resetRateLimit(identifier) {
  delete rateLimitStore.attempts[identifier];
}

