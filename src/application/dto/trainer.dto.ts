import type { TrainerRole } from '@domain/entities/trainer';

export type CreateTrainerInput = {
  name: string;
  username: string;
  password: string;
};

export type TrainerOutput = {
  id: string;
  name: string;
  username: string;
  role: TrainerRole;
  createdAt: Date;
};
