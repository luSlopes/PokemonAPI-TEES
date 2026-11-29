import type { Trainer, TrainerRole } from '../entities/trainer';

export type CreateTrainerData = Pick<
  Trainer,
  'name' | 'username' | 'passwordHash'
> & {
  role?: TrainerRole;
};

export interface ITrainerRepository {
  findById(id: string): Promise<Trainer | null>;
  findByUsername(username: string): Promise<Trainer | null>;
  findAll(): Promise<Trainer[]>;
  create(data: CreateTrainerData): Promise<Trainer>;
  updateRole(id: string, role: TrainerRole): Promise<Trainer>;
}
