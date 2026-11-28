import type { Capture } from '../entities/capture';

export type CreateCaptureData = Omit<Capture, 'id' | 'capturedAt'>;

export interface ICaptureRepository {
  create(data: CreateCaptureData): Promise<Capture>;
  findById(id: string): Promise<Capture | null>;
  findByTrainerId(trainerId: string): Promise<Capture[]>;
  countByTrainerId(trainerId: string): Promise<number>;
  deleteById(id: string): Promise<void>;
}
