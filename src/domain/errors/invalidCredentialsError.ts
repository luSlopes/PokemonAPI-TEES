import { AppError } from './appError';

export class InvalidCredentialsError extends AppError {
  constructor() {
    super('Username ou senha inválidos', 401);
  }
}
