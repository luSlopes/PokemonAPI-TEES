import type { FastifyInstance } from 'fastify';

const FRONTEND_CORS_PATTERNS: RegExp[] = [
  /^\/api\/v1\/auth(\/|$)/,
  /^\/api\/v1\/pokedex(\/|$)/,
  /^\/api\/v1\/pokemons(\/|$)/,
  /^\/api\/v1\/me(\/|$)/,
  /^\/api\/v1\/trainers\/[^/]+\/team$/,
];

const isCorsAllowedPath = (url: string): boolean => {
  const path = url.split('?')[0] ?? url;
  return FRONTEND_CORS_PATTERNS.some((pattern) => pattern.test(path));
};

const parseAllowedOrigins = (): string[] => {
  const raw = process.env.CORS_ORIGIN ?? 'http://localhost:5173';
  return raw
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
};

export const registerCors = (app: FastifyInstance): void => {
  const allowedOrigins = parseAllowedOrigins();

  app.addHook('onRequest', (req, reply, done) => {
    if (!isCorsAllowedPath(req.url)) {
      done();
      return;
    }

    const requestOrigin = req.headers.origin;
    if (!requestOrigin) {
      done();
      return;
    }

    const allowAll = allowedOrigins.includes('*');
    const isAllowedOrigin = allowAll || allowedOrigins.includes(requestOrigin);

    if (!isAllowedOrigin) {
      done();
      return;
    }

    reply.header('Access-Control-Allow-Origin', allowAll ? '*' : requestOrigin);
    reply.header('Vary', 'Origin');
    reply.header('Access-Control-Allow-Methods', 'GET, POST, DELETE, OPTIONS');
    reply.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');

    if (req.method === 'OPTIONS') {
      reply.status(204).send();
      return;
    }

    done();
  });
};
