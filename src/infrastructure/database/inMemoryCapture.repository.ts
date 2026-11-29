import type { Capture } from '@domain/entities/capture';
import type {
  CreateCaptureData,
  ICaptureRepository,
} from '@domain/repositories/ICaptureRepository';

export class InMemoryCaptureRepository implements ICaptureRepository {
  private captures: Capture[] = [
    {
      id: 'capture-pikachu',
      trainerId: 'trainer-ash',
      pokemonName: 'pikachu',
      types: ['electric'],
      hp: 35,
      imageUrl:
        'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/25.png',
      capturedAt: new Date('2026-01-12T10:00:00.000Z'),
    },
    {
      id: 'capture-staryu',
      trainerId: 'trainer-misty',
      pokemonName: 'staryu',
      types: ['water'],
      hp: 30,
      imageUrl:
        'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/120.png',
      capturedAt: new Date('2026-01-13T10:00:00.000Z'),
    },
  ];

  async create(data: CreateCaptureData): Promise<Capture> {
    const capture: Capture = {
      id: crypto.randomUUID(),
      ...data,
      capturedAt: new Date(),
    };

    this.captures.push(capture);
    return capture;
  }

  async findById(id: string): Promise<Capture | null> {
    return this.captures.find((capture) => capture.id === id) ?? null;
  }

  async findByTrainerId(trainerId: string): Promise<Capture[]> {
    return this.captures
      .filter((capture) => capture.trainerId === trainerId)
      .sort((first, second) => first.capturedAt.getTime() - second.capturedAt.getTime());
  }

  async countByTrainerId(trainerId: string): Promise<number> {
    return this.captures.filter((capture) => capture.trainerId === trainerId)
      .length;
  }

  async deleteById(id: string): Promise<void> {
    this.captures = this.captures.filter((capture) => capture.id !== id);
  }
}
