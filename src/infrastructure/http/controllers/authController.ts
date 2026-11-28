import type { FastifyReply, FastifyRequest } from 'fastify';
import { RegisterUseCase } from '@application/useCases/registerUseCase';
import { LoginUseCase } from '@application/useCases/loginUseCase';
import { loginBodySchema, registerBodySchema } from '../schemas/authSchema';

export class AuthController {
  constructor(
    private readonly registerUseCase: RegisterUseCase,
    private readonly loginUseCase: LoginUseCase,
  ) {}

  register = async (req: FastifyRequest, reply: FastifyReply) => {
    const { name, username, password } = registerBodySchema.parse(req.body);
    const trainer = await this.registerUseCase.execute({
      name,
      username,
      password,
    });
    return reply.status(201).send(trainer);
  };

  login = async (req: FastifyRequest, reply: FastifyReply) => {
    const { username, password } = loginBodySchema.parse(req.body);
    const result = await this.loginUseCase.execute({ username, password });
    return reply.status(200).send(result);
  };
}
