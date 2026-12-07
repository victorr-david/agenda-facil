import { z } from 'zod';
import { STATUS } from '../models/Agendamento.js';
import { objectId, dataHoraISO, paginacao } from './comum.js';

const observacoes = z.string().trim().max(300, 'Observações devem ter no máximo 300 caracteres');

export const criarAgendamentoSchema = z.object({
  servicoId: objectId('servicoId'),
  dataHoraInicio: dataHoraISO,
  observacoes: observacoes.default(''),
  clienteId: objectId('clienteId').optional(), // só admin
});

export const atualizarAgendamentoSchema = z
  .object({
    servicoId: objectId('servicoId').optional(),
    dataHoraInicio: dataHoraISO.optional(),
    observacoes: observacoes.optional(),
  })
  .refine((d) => Object.keys(d).length > 0, 'Informe ao menos um campo para atualizar');

export const statusSchema = z.object({
  status: z.enum(STATUS, {
    required_error: 'status é obrigatório',
    invalid_type_error: `status inválido. Use: ${STATUS.join(', ')}`,
    message: `status inválido. Use: ${STATUS.join(', ')}`,
  }),
});

export const listarAgendamentosQuery = z.object({
  data: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'data deve estar no formato AAAA-MM-DD').optional(),
  status: z.enum(STATUS, { message: `status inválido. Use: ${STATUS.join(', ')}` }).optional(),
  servicoId: objectId('servicoId').optional(),
  clienteId: objectId('clienteId').optional(), // só admin
  ...paginacao,
});

export const horariosQuery = z.object({
  data: z.string({ required_error: 'data é obrigatória' }).regex(/^\d{4}-\d{2}-\d{2}$/, 'data deve estar no formato AAAA-MM-DD'),
  servicoId: objectId('servicoId'),
  ignorarId: objectId('ignorarId').optional(), // usado ao reagendar
});
