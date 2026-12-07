import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { Usuario } from '../models/Usuario.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const gerarToken = (usuario) =>
  jwt.sign({ perfil: usuario.perfil }, env.jwtSecret, { subject: String(usuario._id), expiresIn: env.jwtExpiresIn });

export const register = asyncHandler(async (req, res) => {
  const { nome, email, senha, telefone } = req.body;
  if (await Usuario.exists({ email })) {
    throw new AppError(409, 'E-mail já cadastrado', ['Use outro e-mail ou faça login']);
  }
  const hash = await bcrypt.hash(senha, 10);
  // O perfil é sempre "cliente" no cadastro público; admins são criados via seed
  const usuario = await Usuario.create({ nome, email, senha: hash, telefone, perfil: 'cliente' });
  res.status(201).json({ usuario });
});

export const login = asyncHandler(async (req, res) => {
  const { email, senha } = req.body;
  const usuario = await Usuario.findOne({ email }).select('+senha');
  const ok = usuario && (await bcrypt.compare(senha, usuario.senha));
  if (!ok) throw new AppError(401, 'E-mail ou senha inválidos');
  res.json({ token: gerarToken(usuario), usuario });
});

export const me = asyncHandler(async (req, res) => {
  const usuario = await Usuario.findById(req.user.id);
  if (!usuario) throw new AppError(401, 'Usuário não encontrado');
  res.json({ usuario });
});
