import type { Trainer, TrainerRole } from '@domain/entities/trainer';
import type {
  CreateTrainerData,
  ITrainerRepository,
} from '@domain/repositories/ITrainerRepository';

const mockPasswordHash =
  '$argon2id$v=19$m=65536,t=2,p=1$FDIDBERCYR4us30znyzRyLmtoHj4d7rra3oAcXW9ug8$fxbj5I0kxxFvSbiLq66oEjl2RfagQgTl2UPZNy/3Giw';

export class InMemoryTrainerRepository implements ITrainerRepository {
  private trainers: Trainer[] = [
    {
      id: 'trainer-ash',
      name: 'Ash Ketchum',
      username: 'ash',
      passwordHash: mockPasswordHash,
      role: 'TRAINER',
      createdAt: new Date('2026-01-10T10:00:00.000Z'),
    },
    {
      id: 'trainer-misty',
      name: 'Misty',
      username: 'misty',
      passwordHash: mockPasswordHash,
      role: 'GYM_LEADER',
      createdAt: new Date('2026-01-11T10:00:00.000Z'),
    },
  ];

  async findById(id: string): Promise<Trainer | null> {
    return this.trainers.find((trainer) => trainer.id === id) ?? null;
  }

  async findByUsername(username: string): Promise<Trainer | null> {
    return (
      this.trainers.find((trainer) => trainer.username === username) ?? null
    );
  }

  async findAll(): Promise<Trainer[]> {
    return [...this.trainers];
  }

  async create(data: CreateTrainerData): Promise<Trainer> {
    const trainer: Trainer = {
      id: crypto.randomUUID(),
      name: data.name,
      username: data.username,
      passwordHash: data.passwordHash,
      role: data.role ?? 'TRAINER',
      createdAt: new Date(),
    };

    this.trainers.push(trainer);
    return trainer;
  }

  async updateRole(id: string, role: TrainerRole): Promise<Trainer> {
    const trainer = await this.findById(id);
    if (!trainer) {
      throw new Error(`Treinador "${id}" não encontrado`);
    }

    trainer.role = role;
    return trainer;
  }
}
