import { env } from '../config/env.js';
import { Agendamento } from '../models/Agendamento.js';
import { AppError } from '../utils/AppError.js';
import { diaLocal, formatarHora, intervaloDoDia, minutosDoDia } from '../utils/datetime.js';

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

// Horários do dia para um serviço: [{ hora: 'HH:MM', inicio: Date, livre: boolean }]
// Usado pelo front para montar a grade de horários livres/ocupados.
export async function gerarHorarios(data, duracaoMinutos, ignorarId = null) {
  const { inicio: inicioDia, fim: fimDia } = intervaloDoDia(data);
  const filtro = {
    status: { $ne: 'cancelado' },
    dataHoraInicio: { $lt: fimDia },
    dataHoraFim: { $gt: inicioDia },
  };
  if (ignorarId) filtro._id = { $ne: ignorarId };
  const ocupados = await Agendamento.find(filtro).select('dataHoraInicio dataHoraFim').lean();

  const agora = Date.now();
  const passo = env.intervaloMinutos;
  const lista = [];
  for (let m = env.expedienteInicio * 60; m + duracaoMinutos <= env.expedienteFim * 60; m += passo) {
    const inicio = new Date(inicioDia.getTime() + m * 60000);
    const fim = new Date(inicio.getTime() + duracaoMinutos * 60000);
    const conflito = ocupados.some((a) => inicio < a.dataHoraFim && fim > a.dataHoraInicio);
    lista.push({ hora: `${pad(Math.floor(m / 60))}:${pad(m % 60)}`, inicio, livre: !conflito && inicio.getTime() > agora });
  }
  return lista;
}
