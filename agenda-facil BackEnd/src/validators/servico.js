import { z } from 'zod';
import { texto, paginacao } from './comum.js';

export const servicoSchema = z.object({
  nome: texto('Nome', { min: 2, max: 100 }),
  descricao: z.string().trim().max(500, 'Descrição deve ter no máximo 500 caracteres').default(''),
  preco: z
    .number({ required_error: 'Preço é obrigatório', invalid_type_error: 'Preço deve ser numérico' })
    .positive('Preço deve ser maior que zero'),
  duracaoMinutos: z
    .number({ required_error: 'Duração é obrigatória', invalid_type_error: 'Duração deve ser numérica' })
    .int('Duração deve ser um número inteiro')
    .min(5, 'Duração mínima é 5 minutos')
    .max(480, 'Duração máxima é 480 minutos'),
  ativo: z.boolean({ invalid_type_error: 'ativo deve ser true ou false' }).default(true),
});

export const listarServicosQuery = z.object({
  nome: z.string().trim().optional(),
  precoMin: z.coerce.number().min(0, 'precoMin inválido').optional(),
  precoMax: z.coerce.number().min(0, 'precoMax inválido').optional(),
  ativo: z.enum(['true', 'false'], { invalid_type_error: 'ativo deve ser true ou false' }).optional(),
  ...paginacao,
});
