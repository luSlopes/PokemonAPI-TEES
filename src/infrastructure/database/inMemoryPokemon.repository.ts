import { type IPokemonRepository } from '@domain/repositories/pokemon.repository';
import { type Pokemon } from '@domain/entities/pokemon';
import { PokemonNotFoundError } from '@domain/errors/pokemonNotFoundError';
import { DuplicatedPokemonError } from '@domain/errors/duplicatedPokemon.error';

export class InMemoryPokemonRepository implements IPokemonRepository {
  private InMemoryDatabase: Pokemon[] = [
    //Mocking com alguns valores padrão
    { id: '1', name: 'Bulbasaur', type: 'Grass', hp: 45 },
    { id: '4', name: 'Charmander', type: 'Fire', hp: 39 },
    { id: '7', name: 'Squirtle', type: 'Water', hp: 44 },
  ];

  async findPokemonById(id: string): Promise<Pokemon> {
    const pokemon = this.InMemoryDatabase.find((pokemon) => pokemon.id === id);

    if (!pokemon) {
      throw new PokemonNotFoundError(id);
    }
    return pokemon;
  }

  async createPokemon(pokemon: Pokemon): Promise<Pokemon> {
    const { id } = pokemon;

    if (
      this.InMemoryDatabase.find((pokemon) => pokemon.id === id) !== undefined
    ) {
      throw new DuplicatedPokemonError(
        `Pokémon de id: ${id} já cadastrado no catálogo`,
        404,
      );
    }

    const oldLength = this.InMemoryDatabase.length;
    const newLenght = this.InMemoryDatabase.push(pokemon);

    if (newLenght === oldLength) {
      throw new Error('Pokemon não pode ser adicionado ao catálogo');
    }

    return pokemon;
  }

  async findAllPokemons(): Promise<Pokemon[]> {
    return this.InMemoryDatabase;
  }

  async findAllByType(type: string): Promise<Pokemon[]> {
    const filteredPokemons = this.InMemoryDatabase.filter(
      (pokemon) => pokemon.type === type,
    );

    if (filteredPokemons.length === 0) {
      throw new PokemonNotFoundError(type);
    }

    return filteredPokemons;
  }

  async deletePokemon(id: string): Promise<Pokemon> {
    const deleted_pokemon = this.InMemoryDatabase.find(
      (pokemon) => pokemon.id === id,
    );

    if (!deleted_pokemon) {
      throw new PokemonNotFoundError(id);
    }

    this.InMemoryDatabase = this.InMemoryDatabase.filter(
      (pokemon) => pokemon.id !== id,
    );
    return deleted_pokemon;
  }

  async updatePokemon(
    id: string,
    newData: Omit<Pokemon, 'id'>,
  ): Promise<Pokemon> {
    this.InMemoryDatabase = this.InMemoryDatabase.map((pokemon) => {
      return pokemon.id === id ? (pokemon = { id, ...newData }) : pokemon;
    });

    return await this.findPokemonById(id);
  }
}
