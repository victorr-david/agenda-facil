import mongoose from 'mongoose';
import { AppError } from '../utils/AppError.js';

export function rotaNaoEncontrada(req, _res, next) {
  next(new AppError(404, `Rota não encontrada: ${req.method} ${req.originalUrl}`));
}

// Formato padrão de erro: { erro, detalhes: [] }
export function errorHandler(err, _req, res, _next) {
  let status = 500;
  let erro = 'Erro interno do servidor';
  let detalhes = [];

  if (err instanceof AppError) {
    ({ status, message: erro, detalhes } = err);
  } else if (err.type === 'entity.parse.failed') {
    status = 400;
    erro = 'JSON inválido no corpo da requisição';
  } else if (err instanceof mongoose.Error.ValidationError) {
    status = 400;
    erro = 'Dados inválidos';
    detalhes = Object.values(err.errors).map((e) => e.message);
  } else if (err instanceof mongoose.Error.CastError) {
    status = 400;
    erro = 'Identificador inválido';
  } else if (err.code === 11000) {
    status = 409;
    erro = 'Registro duplicado';
    detalhes = Object.keys(err.keyValue || {}).map((c) => `${c} já cadastrado`);
  } else {
    console.error(err);
  }

  res.status(status).json({ erro, detalhes });
}
