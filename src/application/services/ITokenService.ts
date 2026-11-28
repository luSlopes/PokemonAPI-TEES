import type { TrainerRole } from '@domain/entities/trainer';

export type TokenPayload = {
  sub: string;
  username: string;
  role: TrainerRole;
};

export interface ITokenService {
  signAccessToken(payload: TokenPayload): string;
  signRefreshToken(payload: TokenPayload): string;
  verifyAccessToken(token: string): TokenPayload;
  verifyRefreshToken(token: string): TokenPayload;
}
