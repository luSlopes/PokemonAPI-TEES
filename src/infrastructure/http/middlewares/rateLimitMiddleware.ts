import type {
  FastifyReply,
  FastifyRequest,
  preHandlerHookHandler,
} from 'fastify';
import { TooManyRequestsError } from '@domain/errors/tooManyRequestsError';
import { LoginRateLimitError } from '@domain/errors/loginRateLimitError';

type RateLimitEntry = {
  count: number;
  resetAt: number;
};

export type RateLimiterOptions = {
  max: number;
  windowMs: number;
  createError: (retryAfterSeconds: number) => Error;
  skip?: (req: FastifyRequest) => boolean;
};

export const FIFTEEN_MINUTES_MS = 15 * 60 * 1000;

export const createRateLimiter = ({
  max,
  windowMs,
  createError,
  skip,
}: RateLimiterOptions): preHandlerHookHandler => {
  const store = new Map<string, RateLimitEntry>();

  return async (req: FastifyRequest, reply: FastifyReply) => {
    if (skip?.(req)) {
      return;
    }

    const now = Date.now();
    const key = req.ip || 'unknown';
    const existing = store.get(key);

    if (!existing || existing.resetAt <= now) {
      const resetAt = now + windowMs;
      store.set(key, { count: 1, resetAt });
      reply.header('X-RateLimit-Limit', max);
      reply.header('X-RateLimit-Remaining', Math.max(0, max - 1));
      reply.header('X-RateLimit-Reset', Math.ceil(resetAt / 1000));
      return;
    }

    if (existing.count >= max) {
      const retryAfterSeconds = Math.max(
        1,
        Math.ceil((existing.resetAt - now) / 1000),
      );
      reply.header('X-RateLimit-Limit', max);
      reply.header('X-RateLimit-Remaining', 0);
      reply.header('X-RateLimit-Reset', Math.ceil(existing.resetAt / 1000));
      reply.header('Retry-After', retryAfterSeconds);
      throw createError(retryAfterSeconds);
    }

    existing.count += 1;
    reply.header('X-RateLimit-Limit', max);
    reply.header('X-RateLimit-Remaining', Math.max(0, max - existing.count));
    reply.header('X-RateLimit-Reset', Math.ceil(existing.resetAt / 1000));
  };
};

export const createGlobalRateLimiter = (
  max = 100,
  windowMs = FIFTEEN_MINUTES_MS,
): preHandlerHookHandler =>
  createRateLimiter({
    max,
    windowMs,
    createError: () => new TooManyRequestsError(),
    skip: (req) => {
      const path = req.url.split('?')[0] ?? req.url;
      return req.method === 'POST' && path === '/api/v1/auth/login';
    },
  });

export const createLoginRateLimiter = (
  max = 5,
  windowMs = FIFTEEN_MINUTES_MS,
): preHandlerHookHandler =>
  createRateLimiter({
    max,
    windowMs,
    createError: (retryAfterSeconds) =>
      new LoginRateLimitError(retryAfterSeconds),
  });
