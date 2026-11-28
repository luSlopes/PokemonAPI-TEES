import type { ITrainerRepository } from '@domain/repositories/ITrainerRepository';
import { InvalidCredentialsError } from '@domain/errors/invalidCredentialsError';
import type { IPasswordHasher } from '../services/IPasswordHasher';
import type { ITokenService } from '../services/ITokenService';
import type { LoginInput, LoginOutput } from '../dto/auth.dto';

export class LoginUseCase {
  constructor(
    private readonly trainerRepository: ITrainerRepository,
    private readonly passwordHasher: IPasswordHasher,
    private readonly tokenService: ITokenService,
  ) {}

  async execute({ username, password }: LoginInput): Promise<LoginOutput> {
    const normalizedUsername = username.trim().toLowerCase();
    const trainer =
      await this.trainerRepository.findByUsername(normalizedUsername);

    if (!trainer) {
      throw new InvalidCredentialsError();
    }

    const isPasswordValid = await this.passwordHasher.verify(
      password,
      trainer.passwordHash,
    );

    if (!isPasswordValid) {
      throw new InvalidCredentialsError();
    }

    const tokenPayload = {
      sub: trainer.id,
      username: trainer.username,
      role: trainer.role,
    };

    const accessToken = this.tokenService.signAccessToken(tokenPayload);
    const refreshToken = this.tokenService.signRefreshToken(tokenPayload);

    return {
      accessToken,
      refreshToken,
      tokenType: 'Bearer',
      trainer: {
        id: trainer.id,
        name: trainer.name,
        username: trainer.username,
        role: trainer.role,
      },
    };
  }
}
