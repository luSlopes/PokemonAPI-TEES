import type { FastifyInstance, preHandlerHookHandler } from 'fastify';
import type { TrainerController } from '../controllers/trainerController';

export const trainersRoutes =
  (
    controller: TrainerController,
    authMiddleware: preHandlerHookHandler,
    rbacMiddleware: preHandlerHookHandler,
  ) =>
  async (app: FastifyInstance) => {
    app.get('/', controller.list);
    app.post('/', controller.create);
    app.post('/:trainerId/captures', controller.capture);
    app.get('/:trainerId/team', controller.getTeam);
    app.patch(
      '/:id/role',
      { preHandler: [authMiddleware, rbacMiddleware] },
      controller.updateRole,
    );
  };
