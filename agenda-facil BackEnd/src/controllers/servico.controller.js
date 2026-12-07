import { Agendamento } from '../models/Agendamento.js';
import { Servico } from '../models/Servico.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { montarPaginacao } from '../utils/pagination.js';

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const ehAdmin = (req) => req.user?.perfil === 'admin';

// Regra: nome de serviço único (sem diferenciar maiúsculas/minúsculas)
async function garantirNomeUnico(nome, ignorarId = null) {
  const filtro = { nome: { $regex: `^${escapeRegex(nome.trim())}$`, $options: 'i' } };
  if (ignorarId) filtro._id = { $ne: ignorarId };
  if (await Servico.exists(filtro)) {
    throw new AppError(409, 'Já existe um serviço com esse nome', ['Escolha outro nome para o serviço']);
  }
}

export const listar = asyncHandler(async (req, res) => {
  const { nome, precoMin, precoMax, ativo, page, limit } = req.query;
  const filtro = {};
  if (nome) filtro.nome = { $regex: escapeRegex(nome), $options: 'i' };
  if (precoMin !== undefined || precoMax !== undefined) {
    filtro.preco = {};
    if (precoMin !== undefined) filtro.preco.$gte = precoMin;
    if (precoMax !== undefined) filtro.preco.$lte = precoMax;
  }
  // Regra 7: quem não é admin só enxerga serviços ativos
  if (!ehAdmin(req)) filtro.ativo = true;
  else if (ativo !== undefined) filtro.ativo = ativo === 'true';

  const [data, total] = await Promise.all([
    Servico.find(filtro).sort({ nome: 1 }).skip((page - 1) * limit).limit(limit),
    Servico.countDocuments(filtro),
  ]);
  res.json({ data, paginacao: montarPaginacao({ page, limit, total }) });
});

export const obter = asyncHandler(async (req, res) => {
  const servico = await Servico.findById(req.params.id);
  if (!servico || (!servico.ativo && !ehAdmin(req))) throw new AppError(404, 'Serviço não encontrado');
  res.json(servico);
});

export const criar = asyncHandler(async (req, res) => {
  await garantirNomeUnico(req.body.nome);
  const servico = await Servico.create(req.body);
  res.status(201).json(servico);
});

export const atualizar = asyncHandler(async (req, res) => {
  await garantirNomeUnico(req.body.nome, req.params.id);
  const servico = await Servico.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!servico) throw new AppError(404, 'Serviço não encontrado');
  res.json(servico);
});

export const excluir = asyncHandler(async (req, res) => {
  const servico = await Servico.findById(req.params.id);
  if (!servico) throw new AppError(404, 'Serviço não encontrado');

  // Regra 6: com agendamentos futuros ativos, só é possível desativar
  const futuros = await Agendamento.countDocuments({
    servico: servico._id,
    status: { $in: ['pendente', 'confirmado'] },
    dataHoraInicio: { $gt: new Date() },
  });
  if (futuros > 0) {
    throw new AppError(409, 'Serviço possui agendamentos futuros', [
      `Existem ${futuros} agendamento(s) futuro(s). Desative o serviço (ativo: false) em vez de excluir`,
    ]);
  }
  await servico.deleteOne();
  res.json({ mensagem: 'Serviço excluído com sucesso' });
});
