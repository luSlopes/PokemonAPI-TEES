import { AppError } from './appError';

export class UsernameAlreadyExistsError extends AppError {
  constructor(username: string) {
    super(`O username "${username}" já está em uso`, 409);
  }
}
