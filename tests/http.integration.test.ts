import fastify from 'fastify';
import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CapturePokemonUseCase } from '../src/application/useCases/capturePokemonUseCase';
import { ListTrainersUseCase } from '../src/application/useCases/listTrainersUseCase';
import { LoginUseCase } from '../src/application/useCases/loginUseCase';
import { RegisterUseCase } from '../src/application/useCases/registerUseCase';
import type { IPasswordHasher } from '../src/application/services/IPasswordHasher';
import type { ITokenService } from '../src/application/services/ITokenService';
import type { TokenPayload } from '../src/application/services/ITokenService';
import type { IPokeApiGateway } from '../src/domain/gateway/IPokeApiGateway';
import { InMemoryCaptureRepository } from '../src/infrastructure/database/inMemoryCapture.repository';
import { InMemoryTrainerRepository } from '../src/infrastructure/database/inMemoryTrainer.repository';
import { AuthController } from '../src/infrastructure/http/controllers/authController';
import { TrainerController } from '../src/infrastructure/http/controllers/trainerController';
import { errorHandler } from '../src/infrastructure/http/middlewares/errorHandler';
import { authRoutes } from '../src/infrastructure/http/routes/authRoutes';
import { trainersRoutes } from '../src/infrastructure/http/routes/trainerRoutes';
import { CreateTrainerUseCase } from '../src/application/useCases/createTrainerUseCase';
import { GetTrainerTeamUseCase } from '../src/application/useCases/getTrainerUseCase';
import { UpdateTrainerRoleUseCase } from '../src/application/useCases/updateTrainerRoleUseCase';
import { createRbacMiddleware } from '../src/infrastructure/http/middlewares/rbacMiddleware';
import { createAuthMiddleware } from '../src/infrastructure/http/middlewares/authMiddleware';

describe('rotas HTTP principais', () => {
  let app: ReturnType<typeof fastify>;
  let baseUrl: string;
  const trainers = new InMemoryTrainerRepository();
  const captures = new InMemoryCaptureRepository();
  const hasher: IPasswordHasher = {
    hash: vi.fn(async (password) => `hashed:${password}`),
    verify: vi.fn(async (password, hash) => hash === `hashed:${password}`),
  };
  const tokens: ITokenService = {
    signAccessToken: vi.fn(() => 'access-token'),
    signRefreshToken: vi.fn(() => 'refresh-token'),
    verifyAccessToken: vi.fn((_token: string): TokenPayload => ({
      sub: 'trainer-ash',
      username: 'ash',
      role: 'TRAINER',
    })),
    verifyRefreshToken: vi.fn(),
  };
  const pokemon: IPokeApiGateway = {
    findPokemonByName: vi.fn(async (name) => ({
      name,
      types: ['electric'],
      hp: 35,
      imageUrl: null,
    })),
  };

  beforeEach(async () => {
    app = fastify();
    app.setErrorHandler(errorHandler);
    const register = new RegisterUseCase(trainers, hasher);
    const login = new LoginUseCase(trainers, hasher, tokens);
    const authController = new AuthController(register, login);
    await app.register(
      authRoutes(authController, async () => undefined),
      {
        prefix: '/auth',
      },
    );

    const trainerController = new TrainerController(
      new CreateTrainerUseCase(trainers, hasher),
      new CapturePokemonUseCase(trainers, captures, pokemon),
      new GetTrainerTeamUseCase(trainers, captures),
      new UpdateTrainerRoleUseCase(trainers),
      new ListTrainersUseCase(trainers),
    );
    await app.register(
      trainersRoutes(
        trainerController,
        createAuthMiddleware(tokens),
        createRbacMiddleware(['GYM_LEADER']),
      ),
      { prefix: '/trainers' },
    );
    await app.ready();
    baseUrl = await app.listen({ port: 0, host: '127.0.0.1' });
  });

  afterEach(async () => {
    await app.close();
  });

  it('registra um usuário pela rota HTTP', async () => {
    const response = await request(baseUrl)
      .post('/auth/register')
      .send({
        name: 'Brock',
        username: `brock-${crypto.randomUUID().slice(0, 8)}`,
        password: 'secret123',
      });

    expect(response.status).toBe(201);
    expect(response.body).toMatchObject({ name: 'Brock', role: 'TRAINER' });
    expect(response.body).not.toHaveProperty('passwordHash');
  });

  it('autentica um usuário pela rota HTTP e retorna tokens', async () => {
    const username = `login-${crypto.randomUUID().slice(0, 8)}`;
    await request(baseUrl)
      .post('/auth/register')
      .send({
        name: 'Login Trainer',
        username,
        password: 'secret123',
      })
      .expect(201);

    const response = await request(baseUrl).post('/auth/login').send({
      username,
      password: 'secret123',
    });

    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({
      accessToken: 'access-token',
      refreshToken: 'refresh-token',
      tokenType: 'Bearer',
      trainer: { username },
    });
  });

  it('captura um Pokémon pela rota HTTP', async () => {
    const trainer = await request(baseUrl)
      .post('/auth/register')
      .send({
        name: 'Capture Trainer',
        username: `capture-${crypto.randomUUID().slice(0, 8)}`,
        password: 'secret123',
      })
      .expect(201);

    const response = await request(baseUrl)
      .post(`/trainers/${trainer.body.id}/captures`)
      .send({ pokemonName: 'pikachu' });

    expect(response.status).toBe(201);
    expect(response.body).toMatchObject({
      trainerId: trainer.body.id,
      pokemonName: 'pikachu',
      types: ['electric'],
      hp: 35,
    });
  });

  it('lista treinadores sem expor hashes de senha', async () => {
    const response = await request(baseUrl).get('/trainers');

    expect(response.status).toBe(200);
    expect(response.body).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ id: 'trainer-ash', username: 'ash' }),
      ]),
    );
    expect(response.body[0]).not.toHaveProperty('passwordHash');
  });
});
