import type { FastifyInstance } from 'fastify';
import type { AuthController } from '../controllers/authController';

export const authRoutes =
  (controller: AuthController) => async (app: FastifyInstance) => {
    app.post('/register', controller.register);
    app.post('/login', controller.login);
  };
