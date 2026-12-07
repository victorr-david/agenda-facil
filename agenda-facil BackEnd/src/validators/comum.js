import { z } from 'zod';

export const texto = (campo, { min = 1, max = 100 } = {}) =>
  z
    .string({ required_error: `${campo} é obrigatório`, invalid_type_error: `${campo} deve ser texto` })
    .trim()
    .min(min, min === 1 ? `${campo} é obrigatório` : `${campo} deve ter no mínimo ${min} caracteres`)
    .max(max, `${campo} deve ter no máximo ${max} caracteres`);

export const email = z
  .string({ required_error: 'E-mail é obrigatório', invalid_type_error: 'E-mail inválido' })
  .trim()
  .toLowerCase()
  .email('E-mail inválido');

export const objectId = (campo = 'ID') =>
  z
    .string({ required_error: `${campo} é obrigatório`, invalid_type_error: `${campo} inválido` })
    .regex(/^[0-9a-fA-F]{24}$/, `${campo} inválido`);

export const dataHoraISO = z
  .string({ required_error: 'dataHoraInicio é obrigatória', invalid_type_error: 'dataHoraInicio inválida' })
  .datetime({ offset: true, message: 'Data/hora inválida. Use ISO 8601, ex.: 2026-11-05T14:00:00-03:00' })
  .transform((valor) => new Date(valor));

export const paginacao = {
  page: z.coerce.number().int().min(1, 'page deve ser maior que 0').default(1),
  limit: z.coerce.number().int().min(1, 'limit deve ser maior que 0').max(100, 'limit máximo é 100').default(10),
};

export const idParams = z.object({ id: objectId('ID') });
