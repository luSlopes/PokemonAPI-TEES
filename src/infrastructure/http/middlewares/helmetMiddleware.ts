import type { FastifyInstance } from 'fastify';
import { apiUrl } from '@main/config/config';

const SWAGGER_DOCS_PREFIX = `${apiUrl.base}/docs`;

export const registerHelmet = (app: FastifyInstance): void => {
  app.addHook('onSend', (req, reply, payload, done) => {
    reply.removeHeader('X-Powered-By');
    reply.header('X-Content-Type-Options', 'nosniff');
    reply.header('X-Frame-Options', 'SAMEORIGIN');
    reply.header('X-DNS-Prefetch-Control', 'off');
    reply.header('X-Download-Options', 'noopen');
    reply.header('X-Permitted-Cross-Domain-Policies', 'none');
    reply.header('Referrer-Policy', 'no-referrer');
    reply.header(
      'Strict-Transport-Security',
      'max-age=15552000; includeSubDomains',
    );
    reply.header('Cross-Origin-Opener-Policy', 'same-origin');
    reply.header('Cross-Origin-Resource-Policy', 'same-origin');
    reply.header('Origin-Agent-Cluster', '?1');

    const path = req.url.split('?')[0] ?? req.url;
    if (!path.startsWith(SWAGGER_DOCS_PREFIX)) {
      reply.header(
        'Content-Security-Policy',
        "default-src 'self'; frame-ancestors 'self'; object-src 'none'",
      );
    }

    done(null, payload);
  });
};
