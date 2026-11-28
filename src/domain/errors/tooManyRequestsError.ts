import { AppError } from './appError';

export class TooManyRequestsError extends AppError {
  constructor(
    message = 'Muitas requisições realizadas. Tente novamente mais tarde.',
  ) {
    super(message, 429);
  }
}
