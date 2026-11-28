import type { ITrainerRepository } from '@domain/repositories/ITrainerRepository';
import { UsernameAlreadyExistsError } from '@domain/errors/usernameAlreadyExistsError';
import type { IPasswordHasher } from '../services/IPasswordHasher';
import type { CreateTrainerInput, TrainerOutput } from '../dto/trainer.dto';

export class CreateTrainerUseCase {
  constructor(
    private readonly trainerRepository: ITrainerRepository,
    private readonly passwordHasher: IPasswordHasher,
  ) {}

  async execute({
    name,
    username,
    password,
  }: CreateTrainerInput): Promise<TrainerOutput> {
    const normalizedUsername = username.trim().toLowerCase();
    const existingTrainer =
      await this.trainerRepository.findByUsername(normalizedUsername);

    if (existingTrainer) {
      throw new UsernameAlreadyExistsError(normalizedUsername);
    }

    const passwordHash = await this.passwordHasher.hash(password);
    const trainer = await this.trainerRepository.create({
      name: name.trim(),
      username: normalizedUsername,
      passwordHash,
    });

    return {
      id: trainer.id,
      name: trainer.name,
      username: trainer.username,
      role: trainer.role,
      createdAt: trainer.createdAt,
    };
  }
}
