import type { FastifyReply, FastifyRequest } from 'fastify';
import { CreateTrainerUseCase } from '@application/useCases/createTrainerUseCase';
import { CapturePokemonUseCase } from '@application/useCases/capturePokemonUseCase';
import { GetTrainerTeamUseCase } from '@application/useCases/getTrainerUseCase';
import { UpdateTrainerRoleUseCase } from '@application/useCases/updateTrainerRoleUseCase';
import { ListTrainersUseCase } from '@application/useCases/listTrainersUseCase';
import {
  capturePokemonBodySchema,
  createTrainerBodySchema,
  trainerIdParamsSchema,
  trainerRoleParamsSchema,
  updateTrainerRoleBodySchema,
} from '../schemas/trainerSchema';

export class TrainerController {
  constructor(
    private readonly createTrainerUseCase: CreateTrainerUseCase,
    private readonly capturePokemonUseCase: CapturePokemonUseCase,
    private readonly getTrainerTeamUseCase: GetTrainerTeamUseCase,
    private readonly updateTrainerRoleUseCase: UpdateTrainerRoleUseCase,
    private readonly listTrainersUseCase: ListTrainersUseCase,
  ) {}

  create = async (req: FastifyRequest, reply: FastifyReply) => {
    const { name, username, password } = createTrainerBodySchema.parse(
      req.body,
    );
    const trainer = await this.createTrainerUseCase.execute({
      name,
      username,
      password,
    });
    return reply.status(201).send(trainer);
  };

  capture = async (req: FastifyRequest, reply: FastifyReply) => {
    const { trainerId } = trainerIdParamsSchema.parse(req.params);
    const { pokemonName } = capturePokemonBodySchema.parse(req.body);
    const capture = await this.capturePokemonUseCase.execute({
      trainerId,
      pokemonName,
    });
    return reply.status(201).send(capture);
  };

  getTeam = async (req: FastifyRequest, reply: FastifyReply) => {
    const { trainerId } = trainerIdParamsSchema.parse(req.params);
    const team = await this.getTrainerTeamUseCase.execute(trainerId);
    return reply.status(200).send(team);
  };

  updateRole = async (req: FastifyRequest, reply: FastifyReply) => {
    const { id } = trainerRoleParamsSchema.parse(req.params);
    const { role } = updateTrainerRoleBodySchema.parse(req.body);
    const updated = await this.updateTrainerRoleUseCase.execute({ id, role });
    return reply.status(200).send(updated);
  };

  list = async (_req: FastifyRequest, reply: FastifyReply) => {
    return reply.status(200).send(await this.listTrainersUseCase.execute());
  };
}
