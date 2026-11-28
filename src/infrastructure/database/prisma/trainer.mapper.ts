import type { Trainer as PrismaTrainer } from '@generated/prisma/client';
import type { Trainer } from '@domain/entities/trainer';

export const toDomainTrainer = (row: PrismaTrainer): Trainer => ({
  id: row.id,
  name: row.name,
  username: row.username,
  passwordHash: row.passwordHash,
  role: row.role,
  createdAt: row.createdAt,
});
