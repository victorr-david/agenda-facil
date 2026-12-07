import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { AppError } from '../utils/AppError.js';

function lerToken(req) {
  const header = req.headers.authorization;
  if (!header) return null;
  const [tipo, token] = header.split(' ');
  if (tipo !== 'Bearer' || !token) throw new AppError(401, 'Formato do token inválido. Use: Bearer <token>');
  return token;
}

function decodificar(token) {
  try {
    const payload = jwt.verify(token, env.jwtSecret);
    return { id: payload.sub, perfil: payload.perfil };
  } catch {
    throw new AppError(401, 'Token inválido ou expirado');
  }
}

// Exige token válido
export function autenticar(req, _res, next) {
  try {
    const token = lerToken(req);
    if (!token) throw new AppError(401, 'Token não informado');
    req.user = decodificar(token);
    next();
  } catch (err) {
    next(err);
  }
}

// Rotas públicas que se comportam diferente para admin (ex.: listar serviços inativos)
export function autenticarOpcional(req, _res, next) {
  try {
    const token = lerToken(req);
    if (token) req.user = decodificar(token);
    next();
  } catch (err) {
    next(err);
  }
}

// Restringe por perfil (usar depois de autenticar)
export const autorizar = (...perfis) => (req, _res, next) => {
  if (!req.user || !perfis.includes(req.user.perfil)) {
    return next(new AppError(403, 'Acesso negado para o seu perfil'));
  }
  next();
};
