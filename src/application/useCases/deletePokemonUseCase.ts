import type { ITrainerRepository } from '@domain/repositories/ITrainerRepository';
import type { ICaptureRepository } from '@domain/repositories/ICaptureRepository';
import { TrainerNotFoundError } from '@domain/errors/trainerNotFoundError';
import { CaptureNotFoundError } from '@domain/errors/captureNotFoundError';
import type { CaptureOutput } from '../dto/capture.dto';

export type DeletePokemonInput = {
  trainerId: string;
  captureId: string;
  pokemonName?: string;
};

export class DeletePokemonUseCase {
  constructor(
    private readonly trainerRepository: ITrainerRepository,
    private readonly captureRepository: ICaptureRepository,
  ) {}

  async execute({
    trainerId,
    captureId,
    pokemonName,
  }: DeletePokemonInput): Promise<CaptureOutput> {
    const trainer = await this.trainerRepository.findById(trainerId);
    if (!trainer) {
      throw new TrainerNotFoundError(trainerId);
    }

    const capture = await this.captureRepository.findById(captureId);
    const normalizedName = pokemonName?.trim().toLowerCase();

    if (
      !capture ||
      capture.trainerId !== trainerId ||
      (normalizedName && capture.pokemonName.toLowerCase() !== normalizedName)
    ) {
      throw new CaptureNotFoundError(pokemonName);
    }

    await this.captureRepository.deleteById(capture.id);

    return { ...capture };
  }
}
