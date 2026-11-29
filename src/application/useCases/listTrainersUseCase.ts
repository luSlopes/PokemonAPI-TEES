import type { ITrainerRepository } from '@domain/repositories/ITrainerRepository';

export class ListTrainersUseCase {
  constructor(private readonly trainerRepository: ITrainerRepository) {}

  async execute() {
    const trainers = await this.trainerRepository.findAll();
    return trainers.map(({ id, name, username, role, createdAt }) => ({
      id,
      name,
      username,
      role,
      createdAt,
    }));
  }
}
