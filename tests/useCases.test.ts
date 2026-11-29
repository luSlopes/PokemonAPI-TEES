import { describe, expect, it, vi } from 'vitest';
import { CapturePokemonUseCase } from '../src/application/useCases/capturePokemonUseCase';
import { LoginUseCase } from '../src/application/useCases/loginUseCase';
import { RegisterUseCase } from '../src/application/useCases/registerUseCase';
import { InMemoryCaptureRepository } from '../src/infrastructure/database/inMemoryCapture.repository';
import { InMemoryTrainerRepository } from '../src/infrastructure/database/inMemoryTrainer.repository';
import type { IPokeApiGateway } from '../src/domain/gateway/IPokeApiGateway';
import type { IPasswordHasher } from '../src/application/services/IPasswordHasher';
import type { ITokenService } from '../src/application/services/ITokenService';
import { TeamFullError } from '../src/domain/errors/teamFullError';
import { MAX_TEAM_SIZE } from '../src/domain/constants';

describe('registro de treinador', () => {
  it('registra um usuário', async () => {
    const trainers = new InMemoryTrainerRepository();
    const hasher: IPasswordHasher = {
      hash: vi.fn(async (password) => `hashed:${password}`),
      verify: vi.fn(async (password) => password === 'mock123'),
    };

    const registered = await new RegisterUseCase(trainers, hasher).execute({
      name: '  Red  ',
      username: ' RED ',
      password: 'secret123',
    });
    expect(registered).toMatchObject({
      name: 'Red',
      username: 'red',
      role: 'TRAINER',
    });
    expect(await trainers.findByUsername('red')).toMatchObject({
      id: registered.id,
      passwordHash: 'hashed:secret123',
    });
  });
});

describe('login de treinador', () => {
  it('autentica um usuário e retorna tokens', async () => {
    const trainers = new InMemoryTrainerRepository();
    const hasher: IPasswordHasher = {
      hash: vi.fn(async (password) => `hashed:${password}`),
      verify: vi.fn(async (password, hash) =>
        password === 'mock123' && hash.startsWith('$argon2id$'),
      ),
    };
    const tokens: ITokenService = {
      signAccessToken: vi.fn(() => 'access-token'),
      signRefreshToken: vi.fn(() => 'refresh-token'),
      verifyAccessToken: vi.fn(),
      verifyRefreshToken: vi.fn(),
    };

    const loggedIn = await new LoginUseCase(trainers, hasher, tokens).execute({
      username: 'ash',
      password: 'mock123',
    });

    expect(loggedIn).toMatchObject({
      accessToken: 'access-token',
      refreshToken: 'refresh-token',
      tokenType: 'Bearer',
      trainer: {
        id: 'trainer-ash',
        username: 'ash',
        role: 'TRAINER',
      },
    });
    const payload = {
      sub: 'trainer-ash',
      username: 'ash',
      role: 'TRAINER' as const,
    };
    expect(tokens.signAccessToken).toHaveBeenCalledWith(payload);
    expect(tokens.signRefreshToken).toHaveBeenCalledWith(payload);
  });
});

describe('captura de Pokémon', () => {
  it('registra a captura associada ao treinador', async () => {
    const trainers = new InMemoryTrainerRepository();
    const captures = new InMemoryCaptureRepository();
    const gateway: IPokeApiGateway = {
      findPokemonByName: vi.fn(async () => ({
        name: 'eevee',
        types: ['normal'],
        hp: 55,
        imageUrl: 'https://example.com/eevee.png',
      })),
    };

    const result = await new CapturePokemonUseCase(
      trainers,
      captures,
      gateway,
    ).execute({ trainerId: 'trainer-ash', pokemonName: 'eevee' });

    expect(result).toMatchObject({
      trainerId: 'trainer-ash',
      pokemonName: 'eevee',
      types: ['normal'],
      hp: 55,
      imageUrl: 'https://example.com/eevee.png',
    });
    expect(await captures.findById(result.id)).toEqual(result);
    expect(await captures.countByTrainerId('trainer-ash')).toBe(2);
  });

  it('impede capturas que excedam seis Pokémon no time', async () => {
    const trainers = new InMemoryTrainerRepository();
    const captures = new InMemoryCaptureRepository();
    const gateway: IPokeApiGateway = {
      findPokemonByName: vi.fn(async () => ({
        name: 'eevee',
        types: ['normal'],
        hp: 55,
        imageUrl: null,
      })),
    };
    const useCase = new CapturePokemonUseCase(trainers, captures, gateway);

    for (let i = await captures.countByTrainerId('trainer-ash'); i < MAX_TEAM_SIZE; i++) {
      await captures.create({
        trainerId: 'trainer-ash',
        pokemonName: `pokemon-${i}`,
        types: ['normal'],
        hp: 10,
        imageUrl: null,
      });
    }

    await expect(
      useCase.execute({ trainerId: 'trainer-ash', pokemonName: 'eevee' }),
    ).rejects.toBeInstanceOf(TeamFullError);
    expect(gateway.findPokemonByName).not.toHaveBeenCalled();
    expect(await captures.countByTrainerId('trainer-ash')).toBe(MAX_TEAM_SIZE);
  });
});

describe('RBAC na rota PATCH de treinador', () => {
  it('rejeita treinador sem papel autorizado', async () => {
    const { createRbacMiddleware } = await import('../src/infrastructure/http/middlewares/rbacMiddleware');
    const middleware = createRbacMiddleware(['GYM_LEADER']);
    const request = { user: { sub: 'trainer-ash', username: 'ash', role: 'TRAINER' } };

    await expect(
      middleware.call(
        {} as never,
        request as never,
        {} as never,
        () => undefined,
      ),
    ).rejects.toMatchObject({ statusCode: 403 });
  });
});
