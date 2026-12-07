import { AppError } from '../utils/AppError.js';

// validar({ params, query, body }) com schemas Zod; substitui req.* pelos dados já tratados
export const validar = (schemas) => (req, _res, next) => {
  const detalhes = [];
  for (const parte of ['params', 'query', 'body']) {
    if (!schemas[parte]) continue;
    const resultado = schemas[parte].safeParse(req[parte] ?? {});
    if (resultado.success) {
      req[parte] = resultado.data;
    } else {
      for (const issue of resultado.error.issues) {
        const campo = issue.path.join('.');
        detalhes.push(campo ? `${campo}: ${issue.message}` : issue.message);
      }
    }
  }
  if (detalhes.length) return next(new AppError(400, 'Dados inválidos', detalhes));
  next();
};
