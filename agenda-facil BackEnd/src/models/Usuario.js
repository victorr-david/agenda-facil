import mongoose from 'mongoose';
import { toJSONOptions } from './transform.js';

export const PERFIS = ['admin', 'cliente'];

const usuarioSchema = new mongoose.Schema(
  {
    nome: { type: String, required: true, trim: true, minlength: 2, maxlength: 100 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    senha: { type: String, required: true, select: false },
    telefone: { type: String, trim: true, default: '' },
    perfil: { type: String, enum: PERFIS, default: 'cliente' },
  },
  { timestamps: true, toJSON: toJSONOptions }
);

export const Usuario = mongoose.model('Usuario', usuarioSchema);
