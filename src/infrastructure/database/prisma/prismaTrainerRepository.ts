import type { PrismaClient } from '@generated/prisma/client';
import type { Trainer, TrainerRole } from '@domain/entities/trainer';
import type {
  CreateTrainerData,
  ITrainerRepository,
} from '@domain/repositories/ITrainerRepository';
import { toDomainTrainer } from './trainer.mapper';

export class PrismaTrainerRepository implements ITrainerRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async findById(id: string): Promise<Trainer | null> {
    const row = await this.prisma.trainer.findUnique({ where: { id } });
    return row ? toDomainTrainer(row) : null;
  }

  async findByUsername(username: string): Promise<Trainer | null> {
    const row = await this.prisma.trainer.findUnique({ where: { username } });
    return row ? toDomainTrainer(row) : null;
  }

  async findAll(): Promise<Trainer[]> {
    const rows = await this.prisma.trainer.findMany({
      orderBy: { createdAt: 'asc' },
    });
    return rows.map(toDomainTrainer);
  }

  async create(data: CreateTrainerData): Promise<Trainer> {
    const row = await this.prisma.trainer.create({ data });
    return toDomainTrainer(row);
  }

  async updateRole(id: string, role: TrainerRole): Promise<Trainer> {
    const row = await this.prisma.trainer.update({
      where: { id },
      data: { role },
    });
    return toDomainTrainer(row);
  }
}
