import type { TrainerRole } from '@domain/entities/trainer';

export type RegisterInput = {
  name: string;
  username: string;
  password: string;
};

export type TrainerPublicOutput = {
  id: string;
  name: string;
  username: string;
  role: TrainerRole;
};

export type LoginInput = {
  username: string;
  password: string;
};

export type LoginOutput = {
  accessToken: string;
  refreshToken: string;
  tokenType: 'Bearer';
  trainer: TrainerPublicOutput;
};
