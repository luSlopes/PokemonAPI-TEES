import type { FastifyReply, FastifyRequest } from 'fastify';
import { CapturePokemonUseCase } from '@application/useCases/capturePokemonUseCase';
import { DeletePokemonUseCase } from '@application/useCases/deletePokemonUseCase';
import { MissingTrainerIdError } from '@domain/errors/missingTrainerIdError';
import { PokemonNotFoundError } from '@domain/errors/pokemonNotFoundError';
import { InvalidPokemonError } from '@domain/errors/invalidPokemonError';
import {
  catchPokemonBodySchema,
  releaseCaptureParamsSchema,
  releasePokemonBodySchema,
} from '../schemas/meSchema';

export class MeController {
  constructor(
    private readonly capturePokemonUseCase: CapturePokemonUseCase,
    private readonly deletePokemonUseCase: DeletePokemonUseCase,
  ) {}

  catch = async (req: FastifyRequest, reply: FastifyReply) => {
    const trainerId = req.user?.trainerId;
    if (!trainerId) {
      throw new MissingTrainerIdError();
    }

    const { pokemonName } = catchPokemonBodySchema.parse(req.body);

    try {
      const capture = await this.capturePokemonUseCase.execute({
        trainerId,
        pokemonName,
      });
      return reply.status(201).send(capture);
    } catch (error) {
      if (error instanceof PokemonNotFoundError) {
        throw new InvalidPokemonError(pokemonName);
      }
      throw error;
    }
  };

  release = async (req: FastifyRequest, reply: FastifyReply) => {
    const trainerId = req.user?.trainerId;
    if (!trainerId) {
      throw new MissingTrainerIdError();
    }

    const { captureId } = releaseCaptureParamsSchema.parse(req.params);
    const body = releasePokemonBodySchema.parse(req.body);

    const released = await this.deletePokemonUseCase.execute({
      trainerId,
      captureId,
      pokemonName: body?.pokemonName,
    });

    return reply.status(200).send(released);
  };
}
