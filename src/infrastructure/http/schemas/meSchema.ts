import { z } from 'zod';

export const catchPokemonBodySchema = z.object({
  pokemonName: z.string().trim().min(1, 'pokemonName é obrigatório'),
});

export const releaseCaptureParamsSchema = z.object({
  captureId: z.string().uuid('captureId deve ser um UUID válido'),
});

export const releasePokemonBodySchema = z
  .object({
    pokemonName: z
      .string()
      .trim()
      .min(1, 'pokemonName não pode ser vazio')
      .optional(),
  })
  .optional();
