export type TrainerRole = 'TRAINER' | 'GYM_LEADER';

export type Trainer = {
  id: string;
  name: string;
  username: string;
  passwordHash: string;
  role: TrainerRole;
  createdAt: Date;
};
