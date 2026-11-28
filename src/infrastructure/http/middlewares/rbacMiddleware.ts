import type { preHandlerHookHandler } from 'fastify';
import type { TrainerRole } from '@domain/entities/trainer';
import { ForbiddenError } from '@domain/errors/forbiddenError';

export const createRbacMiddleware =
  (allowedRoles: TrainerRole[] = ['GYM_LEADER']): preHandlerHookHandler =>
  async (req) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      throw new ForbiddenError(req.user?.username);
    }
  };
