import { AppError } from './appError';

export class MissingTrainerIdError extends AppError {
  constructor() {
    super('ID do treinador não encontrado no token JWT', 400);
  }
}
