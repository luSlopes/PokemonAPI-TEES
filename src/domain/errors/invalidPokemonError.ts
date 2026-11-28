import { AppError } from './appError';

export class InvalidPokemonError extends AppError {
  constructor(name: string) {
    super(`Pokémon "${name}" inválido ou não encontrado na PokéAPI`, 400);
  }
}
