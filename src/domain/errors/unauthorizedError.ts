import { AppError } from './appError';

export class UnauthorizedError extends AppError {
  constructor(message = 'Token JWT ausente ou inválido') {
    super(message, 401);
  }
}
