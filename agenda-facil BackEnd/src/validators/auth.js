import { z } from 'zod';
import { texto, email } from './comum.js';

const telefone = z
  .string()
  .trim()
  .transform((s) => s.replace(/\D/g, ''))
  .refine((s) => s === '' || /^\d{10,11}$/.test(s), 'Telefone inválido (use DDD + número)')
  .optional();

export const registerSchema = z.object({
  nome: texto('Nome', { min: 2, max: 100 }),
  email,
  senha: z
    .string({ required_error: 'Senha é obrigatória' })
    .min(6, 'A senha deve ter no mínimo 6 caracteres')
    .max(72, 'A senha deve ter no máximo 72 caracteres'),
  telefone,
});

export const loginSchema = z.object({
  email,
  senha: z.string({ required_error: 'Senha é obrigatória' }).min(1, 'Senha é obrigatória'),
});
