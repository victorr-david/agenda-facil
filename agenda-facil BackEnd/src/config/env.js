import 'dotenv/config';

const obrigatorias = ['MONGODB_URI', 'JWT_SECRET'];
const faltando = obrigatorias.filter((nome) => !process.env[nome]);
if (faltando.length) {
  throw new Error(`Variáveis de ambiente ausentes: ${faltando.join(', ')}. Copie .env.example para .env.`);
}

export const env = {
  port: Number(process.env.PORT) || 3000,
  mongoUri: process.env.MONGODB_URI,
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '1d',
  corsOrigin: (process.env.CORS_ORIGIN || 'http://localhost:5173').split(',').map((o) => o.trim()),
  tzOffset: process.env.TZ_OFFSET || '-03:00',
  expedienteInicio: Number(process.env.EXPEDIENTE_INICIO ?? 9),
  expedienteFim: Number(process.env.EXPEDIENTE_FIM ?? 18),
  intervaloMinutos: Number(process.env.INTERVALO_MINUTOS ?? 30),
  antecedenciaCancelamentoHoras: Number(process.env.ANTECEDENCIA_CANCELAMENTO_HORAS ?? 2),
  admin: {
    nome: process.env.ADMIN_NOME || 'Administrador',
    email: process.env.ADMIN_EMAIL || 'admin@agendafacil.com',
    senha: process.env.ADMIN_SENHA || 'admin123',
  },
};
