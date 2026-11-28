import type { FastifyInstance, preHandlerHookHandler } from 'fastify';
import type { MeController } from '../controllers/meController';

export const meRoutes =
  (controller: MeController, authMiddleware: preHandlerHookHandler) =>
  async (app: FastifyInstance) => {
    app.post('/team/catch', { preHandler: [authMiddleware] }, controller.catch);
    app.delete(
      '/team/:captureId',
      { preHandler: [authMiddleware] },
      controller.release,
    );
  };
