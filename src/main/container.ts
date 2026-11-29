import { prisma } from '@infrastructure/database/prisma/client';
import type { ITrainerRepository } from '@domain/repositories/ITrainerRepository';
import type { ICaptureRepository } from '@domain/repositories/ICaptureRepository';

// Infra: repositórios, gateway e segurança
import { PrismaTrainerRepository } from '@infrastructure/database/prisma/prismaTrainerRepository';
import { PrismaCaptureRepository } from '@infrastructure/database/prisma/prismaCaptureRepository';
import { InMemoryTrainerRepository } from '@infrastructure/database/inMemoryTrainer.repository';
import { InMemoryCaptureRepository } from '@infrastructure/database/inMemoryCapture.repository';
import { PokeApiGateway } from '@infrastructure/providers/pokeApiGateway';
import { BunPasswordHasher } from '@infrastructure/security/bunPasswordHasher';
import { JwtTokenService } from '@infrastructure/security/jwtTokenService';

// Application: use cases
import { SearchPokemonUseCase } from '@application/useCases/searchPokemonUseCase';
import { CreateTrainerUseCase } from '@application/useCases/createTrainerUseCase';
import { CapturePokemonUseCase } from '@application/useCases/capturePokemonUseCase';
import { DeletePokemonUseCase } from '@application/useCases/deletePokemonUseCase';
import { GetTrainerTeamUseCase } from '@application/useCases/getTrainerUseCase';
import { UpdateTrainerRoleUseCase } from '@application/useCases/updateTrainerRoleUseCase';
import { RegisterUseCase } from '@application/useCases/registerUseCase';
import { LoginUseCase } from '@application/useCases/loginUseCase';
import { ListTrainersUseCase } from '@application/useCases/listTrainersUseCase';

import { PokedexController } from '@infrastructure/http/controllers/pokedexController';
import { TrainerController } from '@infrastructure/http/controllers/trainerController';
import { AuthController } from '@infrastructure/http/controllers/authController';
import { MeController } from '@infrastructure/http/controllers/meController';
import { createAuthMiddleware } from '@infrastructure/http/middlewares/authMiddleware';
import { createRbacMiddleware } from '@infrastructure/http/middlewares/rbacMiddleware';
import {
  createGlobalRateLimiter,
  createLoginRateLimiter,
} from '@infrastructure/http/middlewares/rateLimitMiddleware';

// Repositórios, gateway e serviços
const useInMemoryDatabase = process.env.DATABASE_PROVIDER === 'memory';

let trainerRepository: ITrainerRepository;
let captureRepository: ICaptureRepository;

if (useInMemoryDatabase) {
  trainerRepository = new InMemoryTrainerRepository();
  captureRepository = new InMemoryCaptureRepository();
} else {
  if (!prisma) {
    throw new Error('DATABASE_URL não definida');
  }

  trainerRepository = new PrismaTrainerRepository(prisma);
  captureRepository = new PrismaCaptureRepository(prisma);
}
const pokeApiGateway = new PokeApiGateway();
const passwordHasher = new BunPasswordHasher();
const tokenService = new JwtTokenService();

// Use cases
const searchPokemonUseCase = new SearchPokemonUseCase(pokeApiGateway);
const createTrainerUseCase = new CreateTrainerUseCase(
  trainerRepository,
  passwordHasher,
);
const capturePokemonUseCase = new CapturePokemonUseCase(
  trainerRepository,
  captureRepository,
  pokeApiGateway,
);
const deletePokemonUseCase = new DeletePokemonUseCase(
  trainerRepository,
  captureRepository,
);
const getTrainerTeamUseCase = new GetTrainerTeamUseCase(
  trainerRepository,
  captureRepository,
);
const updateTrainerRoleUseCase = new UpdateTrainerRoleUseCase(
  trainerRepository,
);
const registerUseCase = new RegisterUseCase(trainerRepository, passwordHasher);
const loginUseCase = new LoginUseCase(
  trainerRepository,
  passwordHasher,
  tokenService,
);
const listTrainersUseCase = new ListTrainersUseCase(trainerRepository);

// Controllers (instâncias que as rotas recebem)
export const pokedexController = new PokedexController(searchPokemonUseCase);
export const trainerController = new TrainerController(
  createTrainerUseCase,
  capturePokemonUseCase,
  getTrainerTeamUseCase,
  updateTrainerRoleUseCase,
  listTrainersUseCase,
);
export const authController = new AuthController(registerUseCase, loginUseCase);
export const meController = new MeController(
  capturePokemonUseCase,
  deletePokemonUseCase,
);
export const authMiddleware = createAuthMiddleware(tokenService);
export const rbacMiddleware = createRbacMiddleware(['GYM_LEADER']);
export const globalRateLimiter = createGlobalRateLimiter();
export const loginRateLimiter = createLoginRateLimiter();
