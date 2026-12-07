import { env } from '../config/env.js';
import { Agendamento } from '../models/Agendamento.js';
import { AppError } from '../utils/AppError.js';
import { diaLocal, formatarHora, minutosDoDia } from '../utils/datetime.js';

const pad = (n) => String(n).padStart(2, '0');

// Regras 2: horário no futuro e dentro do expediente (mesmo dia)
export function validarJanela(inicio, fim) {
  if (inicio.getTime() <= Date.now()) {
    throw new AppError(400, 'Horário inválido', ['A data/hora do agendamento deve estar no futuro']);
  }
  const dentro =
    diaLocal(inicio) === diaLocal(fim) &&
    minutosDoDia(inicio) >= env.expedienteInicio * 60 &&
    minutosDoDia(fim) <= env.expedienteFim * 60;
  if (!dentro) {
    throw new AppError(400, 'Horário fora do expediente', [
      `Atendimento das ${pad(env.expedienteInicio)}:00 às ${pad(env.expedienteFim)}:00; o serviço deve terminar dentro desse período`,
    ]);
  }
}

// Regra 1: sem sobreposição com agendamentos não cancelados
export async function verificarConflito(inicio, fim, ignorarId = null) {
  const filtro = {
    status: { $ne: 'cancelado' },
    dataHoraInicio: { $lt: fim },
    dataHoraFim: { $gt: inicio },
  };
  if (ignorarId) filtro._id = { $ne: ignorarId };
  const conflito = await Agendamento.findOne(filtro);
  if (conflito) {
    throw new AppError(409, 'Horário indisponível', [
      `Já existe agendamento entre ${formatarHora(conflito.dataHoraInicio)} e ${formatarHora(conflito.dataHoraFim)}`,
    ]);
  }
}

// Regra 4: antecedência mínima (vale para o cliente)
export function antecedenciaSuficiente(dataHoraInicio) {
  return dataHoraInicio.getTime() - Date.now() >= env.antecedenciaCancelamentoHoras * 60 * 60 * 1000;
}

export const calcularFim = (inicio, duracaoMinutos) => new Date(inicio.getTime() + duracaoMinutos * 60000);

