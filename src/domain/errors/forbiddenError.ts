import { AppError } from './appError';

export class ForbiddenError extends AppError {
  constructor(username?: string) {
    super(
      username
        ? `Usuário "${username}" não está autorizado a realizar este serviço`
        : 'Usuário não está autorizado a realizar este serviço',
      403,
    );
  }
}
