import { Agendamento } from '../models/Agendamento.js';
import { Servico } from '../models/Servico.js';
import { Usuario } from '../models/Usuario.js';
import {
  antecedenciaSuficiente,
  calcularFim,
  gerarHorarios,
  validarJanela,
  verificarConflito,
} from '../services/agendamentoRules.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { intervaloDoDia } from '../utils/datetime.js';
import { montarPaginacao } from '../utils/pagination.js';

const ehAdmin = (req) => req.user.perfil === 'admin';
const popular = (query) => query.populate('servico', 'nome preco duracaoMinutos').populate('cliente', 'nome email telefone');

// Regra 5: cliente só acessa os próprios agendamentos
function checarAcesso(req, agendamento) {
  const donoId = String(agendamento.cliente?._id ?? agendamento.cliente);
  if (!ehAdmin(req) && donoId !== req.user.id) {
    throw new AppError(403, 'Você não tem permissão para acessar este agendamento');
  }
}

async function buscarOu404(id) {
  const agendamento = await popular(Agendamento.findById(id));
  if (!agendamento) throw new AppError(404, 'Agendamento não encontrado');
  return agendamento;
}

export const listar = asyncHandler(async (req, res) => {
  const { data, status, servicoId, clienteId, page, limit } = req.query;
  const filtro = {};
  if (status) filtro.status = status;
  if (servicoId) filtro.servico = servicoId;
  if (data) {
    const { inicio, fim } = intervaloDoDia(data);
    filtro.dataHoraInicio = { $gte: inicio, $lt: fim };
  }
  if (ehAdmin(req)) {
    if (clienteId) filtro.cliente = clienteId;
  } else {
    filtro.cliente = req.user.id;
  }

  const [lista, total] = await Promise.all([
    popular(Agendamento.find(filtro).sort({ dataHoraInicio: 1 }).skip((page - 1) * limit).limit(limit)),
    Agendamento.countDocuments(filtro),
  ]);
  res.json({ data: lista, paginacao: montarPaginacao({ page, limit, total }) });
});

// Grade de horários do dia para um serviço (livre/ocupado), sem expor dados de outros clientes
export const horarios = asyncHandler(async (req, res) => {
  const { data, servicoId, ignorarId } = req.query;
  const servico = await Servico.findById(servicoId);
  if (!servico || (!servico.ativo && !ehAdmin(req))) throw new AppError(404, 'Serviço não encontrado');
  const lista = await gerarHorarios(data, servico.duracaoMinutos, ignorarId);
  res.json({ data, servicoId, duracaoMinutos: servico.duracaoMinutos, horarios: lista });
});

export const obter = asyncHandler(async (req, res) => {
  const agendamento = await buscarOu404(req.params.id);
  checarAcesso(req, agendamento);
  res.json(agendamento);
});

export const criar = asyncHandler(async (req, res) => {
  const { servicoId, dataHoraInicio, observacoes, clienteId } = req.body;

  let donoId = req.user.id;
  if (clienteId) {
    if (!ehAdmin(req)) throw new AppError(403, 'Apenas administradores podem agendar para outro cliente');
    if (!(await Usuario.exists({ _id: clienteId }))) throw new AppError(404, 'Cliente não encontrado');
    donoId = clienteId;
  }

  const servico = await Servico.findById(servicoId);
  if (!servico) throw new AppError(404, 'Serviço não encontrado');
  if (!servico.ativo) throw new AppError(400, 'Serviço indisponível', ['Este serviço está inativo']);

  const fim = calcularFim(dataHoraInicio, servico.duracaoMinutos); // Regra 3
  validarJanela(dataHoraInicio, fim);
  await verificarConflito(dataHoraInicio, fim);

  const criado = await Agendamento.create({
    cliente: donoId,
    servico: servico._id,
    dataHoraInicio,
    dataHoraFim: fim,
    observacoes,
  });
  res.status(201).json(await buscarOu404(criado._id));
});

export const atualizar = asyncHandler(async (req, res) => {
  const agendamento = await buscarOu404(req.params.id);
  checarAcesso(req, agendamento);

  if (!['pendente', 'confirmado'].includes(agendamento.status)) {
    throw new AppError(400, 'Agendamento não pode ser alterado', [`Status atual: ${agendamento.status}`]);
  }
  if (!ehAdmin(req) && !antecedenciaSuficiente(agendamento.dataHoraInicio)) {
    throw new AppError(400, 'Antecedência insuficiente', ['Alterações só podem ser feitas com pelo menos 2 horas de antecedência']);
  }

  const { servicoId, dataHoraInicio, observacoes } = req.body;
  const novoServicoId = servicoId ?? String(agendamento.servico._id);
  const mudouServico = novoServicoId !== String(agendamento.servico._id);
  const mudouHorario = dataHoraInicio && dataHoraInicio.getTime() !== agendamento.dataHoraInicio.getTime();

  if (mudouServico || mudouHorario) {
    const servico = await Servico.findById(novoServicoId);
    if (!servico) throw new AppError(404, 'Serviço não encontrado');
    if (mudouServico && !servico.ativo) throw new AppError(400, 'Serviço indisponível', ['Este serviço está inativo']);

    const inicio = dataHoraInicio ?? agendamento.dataHoraInicio;
    const fim = calcularFim(inicio, servico.duracaoMinutos);
    validarJanela(inicio, fim);
    await verificarConflito(inicio, fim, agendamento._id);

    agendamento.servico = servico._id;
    agendamento.dataHoraInicio = inicio;
    agendamento.dataHoraFim = fim;
    // Reagendamento feito pelo cliente volta a depender de confirmação do admin
    if (!ehAdmin(req)) agendamento.status = 'pendente';
  }
  if (observacoes !== undefined) agendamento.observacoes = observacoes;

  await agendamento.save();
  res.json(await buscarOu404(agendamento._id));
});

// Transições permitidas (somente admin)
const TRANSICOES = {
  pendente: ['confirmado', 'cancelado'],
  confirmado: ['concluido', 'cancelado'],
  concluido: [],
  cancelado: [],
};

export const alterarStatus = asyncHandler(async (req, res) => {
  const agendamento = await buscarOu404(req.params.id);
  const { status } = req.body;
  if (!TRANSICOES[agendamento.status].includes(status)) {
    throw new AppError(400, 'Transição de status inválida', [
      `De "${agendamento.status}" só é possível ir para: ${TRANSICOES[agendamento.status].join(', ') || 'nenhum status'}`,
    ]);
  }
  agendamento.status = status;
  await agendamento.save();
  res.json(await buscarOu404(agendamento._id));
});

export const cancelar = asyncHandler(async (req, res) => {
  const agendamento = await buscarOu404(req.params.id);
  checarAcesso(req, agendamento);

  if (agendamento.status === 'cancelado') throw new AppError(400, 'Agendamento já está cancelado');
  if (agendamento.status === 'concluido') throw new AppError(400, 'Agendamento concluído não pode ser cancelado');
  if (!ehAdmin(req) && !antecedenciaSuficiente(agendamento.dataHoraInicio)) {
    throw new AppError(400, 'Antecedência insuficiente', ['O cancelamento exige pelo menos 2 horas de antecedência']);
  }

  agendamento.status = 'cancelado';
  await agendamento.save();
  res.json({ mensagem: 'Agendamento cancelado com sucesso', agendamento: await buscarOu404(agendamento._id) });
});
