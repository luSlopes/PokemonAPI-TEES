import type { FastifyRequest, preHandlerHookHandler } from 'fastify';
import type { ITokenService } from '@application/services/ITokenService';
import type { TrainerRole } from '@domain/entities/trainer';
import { UnauthorizedError } from '@domain/errors/unauthorizedError';
import { MissingTrainerIdError } from '@domain/errors/missingTrainerIdError';

export type AuthenticatedUser = {
  trainerId: string;
  username: string;
  role: TrainerRole;
};

declare module 'fastify' {
  interface FastifyRequest {
    user?: AuthenticatedUser;
  }
}

const extractToken = (req: FastifyRequest): string | null => {
  const authHeader = req.headers.authorization;
  if (typeof authHeader === 'string') {
    const [scheme, token] = authHeader.split(' ');
    if (scheme?.toLowerCase() === 'bearer' && token?.trim()) {
      return token.trim();
    }
  }

  const body = req.body as { token?: unknown } | undefined;
  if (body && typeof body.token === 'string' && body.token.trim()) {
    return body.token.trim();
  }

  return null;
};

export const createAuthMiddleware =
  (tokenService: ITokenService): preHandlerHookHandler =>
  async (req) => {
    const token = extractToken(req);
    if (!token) {
      throw new UnauthorizedError('Token JWT não fornecido');
    }

    const payload = tokenService.verifyAccessToken(token);

    if (typeof payload.sub !== 'string' || !payload.sub.trim()) {
      throw new MissingTrainerIdError();
    }

    req.user = {
      trainerId: payload.sub,
      username: payload.username,
      role: payload.role,
    };
  };
