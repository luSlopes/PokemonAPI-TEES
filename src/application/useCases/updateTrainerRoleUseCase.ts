import type { TrainerRole } from '@domain/entities/trainer';
import type { ITrainerRepository } from '@domain/repositories/ITrainerRepository';
import { TrainerNotFoundError } from '@domain/errors/trainerNotFoundError';
import type { TrainerPublicOutput } from '../dto/auth.dto';

export type UpdateTrainerRoleInput = {
  id: string;
  role: TrainerRole;
};

export class UpdateTrainerRoleUseCase {
  constructor(private readonly trainerRepository: ITrainerRepository) {}

  async execute({
    id,
    role,
  }: UpdateTrainerRoleInput): Promise<TrainerPublicOutput> {
    const existingTrainer = await this.trainerRepository.findById(id);
    if (!existingTrainer) {
      throw new TrainerNotFoundError(id);
    }

    const updated = await this.trainerRepository.updateRole(id, role);

    return {
      id: updated.id,
      name: updated.name,
      username: updated.username,
      role: updated.role,
    };
  }
}
