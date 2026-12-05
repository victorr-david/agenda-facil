import mongoose from 'mongoose';
import { toJSONOptions } from './transform.js';

export const STATUS = ['pendente', 'confirmado', 'concluido', 'cancelado'];

const agendamentoSchema = new mongoose.Schema(
  {
    cliente: { type: mongoose.Schema.Types.ObjectId, ref: 'Usuario', required: true, index: true },
    servico: { type: mongoose.Schema.Types.ObjectId, ref: 'Servico', required: true },
    dataHoraInicio: { type: Date, required: true },
    dataHoraFim: { type: Date, required: true },
    status: { type: String, enum: STATUS, default: 'pendente' },
    observacoes: { type: String, trim: true, maxlength: 300, default: '' },
  },
  { timestamps: true, toJSON: toJSONOptions }
);

// Acelera a busca de conflitos e as listagens por data
agendamentoSchema.index({ dataHoraInicio: 1, dataHoraFim: 1 });

export const Agendamento = mongoose.model('Agendamento', agendamentoSchema);
