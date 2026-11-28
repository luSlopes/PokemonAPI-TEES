import { createHmac, timingSafeEqual } from 'node:crypto';
import type {
  ITokenService,
  TokenPayload,
} from '@application/services/ITokenService';
import { UnauthorizedError } from '@domain/errors/unauthorizedError';

type JwtClaims = TokenPayload & {
  iat: number;
  exp: number;
};

const toBase64Url = (input: string | Buffer): string =>
  Buffer.from(input).toString('base64url');

const fromBase64Url = (input: string): string =>
  Buffer.from(input, 'base64url').toString('utf8');

export class JwtTokenService implements ITokenService {
  private readonly accessSecret: string;
  private readonly refreshSecret: string;
  private readonly accessTtlSeconds: number;
  private readonly refreshTtlSeconds: number;

  constructor(options?: {
    accessSecret?: string;
    refreshSecret?: string;
    accessTtlSeconds?: number;
    refreshTtlSeconds?: number;
  }) {
    this.accessSecret =
      options?.accessSecret ??
      process.env.JWT_SECRET ??
      'dev-access-secret-change-in-production';
    this.refreshSecret =
      options?.refreshSecret ??
      process.env.JWT_REFRESH_SECRET ??
      'dev-refresh-secret-change-in-production';
    this.accessTtlSeconds = options?.accessTtlSeconds ?? 15 * 60;
    this.refreshTtlSeconds = options?.refreshTtlSeconds ?? 7 * 24 * 60 * 60;
  }

  signAccessToken(payload: TokenPayload): string {
    return this.sign(payload, this.accessSecret, this.accessTtlSeconds);
  }

  signRefreshToken(payload: TokenPayload): string {
    return this.sign(payload, this.refreshSecret, this.refreshTtlSeconds);
  }

  verifyAccessToken(token: string): TokenPayload {
    return this.verify(token, this.accessSecret);
  }

  verifyRefreshToken(token: string): TokenPayload {
    return this.verify(token, this.refreshSecret);
  }

  private sign(
    payload: TokenPayload,
    secret: string,
    ttlSeconds: number,
  ): string {
    const now = Math.floor(Date.now() / 1000);
    const header = toBase64Url(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
    const claims: JwtClaims = {
      ...payload,
      iat: now,
      exp: now + ttlSeconds,
    };
    const body = toBase64Url(JSON.stringify(claims));
    const signature = createHmac('sha256', secret)
      .update(`${header}.${body}`)
      .digest('base64url');

    return `${header}.${body}.${signature}`;
  }

  private verify(token: string, secret: string): TokenPayload {
    const parts = token.split('.');
    if (parts.length !== 3) {
      throw new UnauthorizedError('Token JWT inválido');
    }

    const [header, body, signature] = parts as [string, string, string];
    const expectedSignature = createHmac('sha256', secret)
      .update(`${header}.${body}`)
      .digest('base64url');

    const sigBuf = Buffer.from(signature);
    const expectedBuf = Buffer.from(expectedSignature);

    if (
      sigBuf.length !== expectedBuf.length ||
      !timingSafeEqual(sigBuf, expectedBuf)
    ) {
      throw new UnauthorizedError('Token JWT inválido');
    }

    let claims: JwtClaims;
    try {
      claims = JSON.parse(fromBase64Url(body)) as JwtClaims;
    } catch {
      throw new UnauthorizedError('Token JWT inválido');
    }

    const now = Math.floor(Date.now() / 1000);

    if (!claims.exp || claims.exp < now) {
      throw new UnauthorizedError('Token JWT expirado');
    }

    return {
      sub: claims.sub,
      username: claims.username,
      role: claims.role,
    };
  }
}
