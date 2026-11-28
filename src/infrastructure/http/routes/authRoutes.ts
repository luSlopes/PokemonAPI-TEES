import type { FastifyInstance, preHandlerHookHandler } from 'fastify';
import type { AuthController } from '../controllers/authController';

export const authRoutes =
  (controller: AuthController, loginRateLimiter: preHandlerHookHandler) =>
  async (app: FastifyInstance) => {
    app.post('/register', controller.register);
    app.post('/login', { preHandler: [loginRateLimiter] }, controller.login);
  };
