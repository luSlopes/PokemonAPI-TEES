import { z } from 'zod';

export const createTrainerBodySchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'O nome é obrigatório')
    .max(50, 'O nome deve ter no máximo 50 caracteres'),
  username: z
    .string()
    .trim()
    .min(3, 'O username deve ter no mínimo 3 caracteres')
    .max(30, 'O username deve ter no máximo 30 caracteres')
    .regex(
      /^[a-zA-Z0-9_.-]+$/,
      'O username deve conter apenas letras, números, "_", "." ou "-"',
    ),
  password: z
    .string()
    .min(6, 'A senha deve ter no mínimo 6 caracteres')
    .max(100, 'A senha deve ter no máximo 100 caracteres'),
});

export const trainerIdParamsSchema = z.object({
  trainerId: z.string().uuid('trainerId deve ser um UUID válido'),
});

export const capturePokemonBodySchema = z.object({
  pokemonName: z.string().trim().min(1, 'pokemonName é obrigatório'),
});

export const trainerRoleParamsSchema = z.object({
  id: z.string().uuid('id deve ser um UUID válido'),
});

export const updateTrainerRoleBodySchema = z.object({
  role: z.enum(['TRAINER', 'GYM_LEADER']),
});
