import { AppError } from './appError';

const formatWaitTime = (retryAfterSeconds: number): string => {
  if (retryAfterSeconds < 60) {
    return `${retryAfterSeconds} segundo${retryAfterSeconds === 1 ? '' : 's'}`;
  }

  const minutes = Math.ceil(retryAfterSeconds / 60);
  return `${minutes} minuto${minutes === 1 ? '' : 's'}`;
};

export class LoginRateLimitError extends AppError {
  constructor(retryAfterSeconds: number) {
    super(
      `Limite de tentativas de login excedido. Aguarde ${formatWaitTime(retryAfterSeconds)} para tentar novamente.`,
      429,
    );
  }
}
