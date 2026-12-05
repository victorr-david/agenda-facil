import mongoose from 'mongoose';
import { toJSONOptions } from './transform.js';

const servicoSchema = new mongoose.Schema(
  {
    nome: { type: String, required: true, trim: true, minlength: 2, maxlength: 100 },
    descricao: { type: String, trim: true, maxlength: 500, default: '' },
    preco: { type: Number, required: true, min: 0.01 },
    duracaoMinutos: { type: Number, required: true, min: 5, max: 480 },
    ativo: { type: Boolean, default: true },
  },
  { timestamps: true, toJSON: toJSONOptions }
);

export const Servico = mongoose.model('Servico', servicoSchema);
