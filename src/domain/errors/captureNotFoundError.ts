import { AppError } from './appError';

export class CaptureNotFoundError extends AppError {
  constructor(pokemonName?: string) {
    super(
      pokemonName
        ? `O Pokémon "${pokemonName}" não consta nas capturas do treinador`
        : 'Este Pokémon não consta nas capturas do treinador',
      400,
    );
  }
}
