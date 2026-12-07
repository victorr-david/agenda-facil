// Funções de acesso ao backend real (substitui o antigo mockApi.js).
// Mantém os mesmos nomes e formatos de retorno do mock, para que as telas não precisem mudar:
//  - todo objeto tem "_id" (o backend devolve "id"; os dois ficam disponíveis)
//  - agendamentos têm "data" (AAAA-MM-DD) e "hora" (HH:MM) além de dataHoraInicio/dataHoraFim
import { api } from './api';
import { ANTECEDENCIA_CANCELAMENTO_HORAS, juntarDataHora, separarDataHora } from '../utils/formatacao';

// Reexportadas para manter os mesmos imports que as telas usavam do mockApi
export { paraHora, paraMinutos } from '../utils/formatacao';

// ---------- Adaptadores (formato do backend -> formato usado nas telas) ----------
function comId(obj) {
    if (!obj || typeof obj !== 'object') return obj;
    const id = obj.id ?? obj._id;
    return { ...obj, id, _id: id };
}

function adaptarAgendamento(a) {
    if (!a) return a;
    const { data, hora } = separarDataHora(a.dataHoraInicio);
    const fim = a.dataHoraFim ? separarDataHora(a.dataHoraFim).hora : null;
    return {
        ...comId(a),
        cliente: comId(a.cliente),
        servico: comId(a.servico),
        data,
        hora,
        horaFim: fim,
    };
}

const textoOuVazio = (v) => (v === undefined || v === null ? '' : String(v).trim());
const numeroOuNada = (v) => {
    const n = parseFloat(String(v ?? '').replace(',', '.'));
    return Number.isNaN(n) ? undefined : n;
};

// Busca todas as páginas de uma listagem (o backend limita a 100 itens por página)
async function buscarTodas(url, params = {}) {
    const itens = [];
    let page = 1;
    let totalPages;
    do {
        const { data } = await api.get(url, { params: { ...params, page, limit: 100 } });
        itens.push(...data.data);
        totalPages = data.paginacao?.totalPages ?? 1;
        page += 1;
    } while (page <= totalPages);
    return itens;
}

// ---------- AUTH ----------
export async function login(email, senha) {
    const { data } = await api.post('/auth/login', { email: email.trim(), senha });
    return { token: data.token, usuario: comId(data.usuario) };
}

// O backend cadastra e devolve só o usuário; em seguida fazemos login para obter o token
export async function cadastrar({ nome, email, telefone, senha }) {
    await api.post('/auth/register', {
        nome: nome.trim(),
        email: email.trim(),
        senha,
        ...(textoOuVazio(telefone) ? { telefone: textoOuVazio(telefone) } : {}),
    });
    return login(email, senha);
}

export async function usuarioLogado() {
    const { data } = await api.get('/auth/me');
    return comId(data.usuario);
}

// ---------- SERVIÇOS ----------
export async function listarServicos({ busca = '', precoMin = '', precoMax = '', incluirInativos = false, page = 1, limit = 6 } = {}) {
    const params = { page, limit };
    if (textoOuVazio(busca)) params.nome = textoOuVazio(busca);
    const min = numeroOuNada(precoMin);
    const max = numeroOuNada(precoMax);
    if (min !== undefined) params.precoMin = min;
    if (max !== undefined) params.precoMax = max;
    // Para o admin o backend devolve ativos e inativos; quando não queremos inativos, filtramos
    if (!incluirInativos) params.ativo = 'true';
    const { data } = await api.get('/servicos', { params });
    const p = data.paginacao;
    return { dados: data.data.map(comId), total: p.total, page: p.page, limit: p.limit, totalPages: p.totalPages };
}

export async function buscarServico(id) {
    const { data } = await api.get(`/servicos/${id}`);
    return comId(data);
}

function corpoServico(dados) {
    return {
        nome: textoOuVazio(dados.nome),
        descricao: textoOuVazio(dados.descricao),
        preco: Number(dados.preco),
        duracaoMinutos: Number(dados.duracaoMinutos),
        ativo: dados.ativo !== false,
    };
}

export async function criarServico(dados) {
    const { data } = await api.post('/servicos', corpoServico(dados));
    return comId(data);
}

export async function atualizarServico(id, dados) {
    const { data } = await api.put(`/servicos/${id}`, corpoServico(dados));
    return comId(data);
}

export async function removerServico(id) {
    await api.delete(`/servicos/${id}`);
}

// ---------- HORÁRIOS ----------
// Retorna [{ hora: 'HH:MM', livre: boolean }] calculado pelo backend
export async function listarHorarios({ data, servicoId, ignorarId } = {}) {
    if (!data || !servicoId) return [];
    const params = { data, servicoId };
    if (ignorarId) params.ignorarId = ignorarId;
    const { data: resp } = await api.get('/agendamentos/horarios', { params });
    return resp.horarios.map(({ hora, livre }) => ({ hora, livre }));
}

// ---------- AGENDAMENTOS ----------
// Agendamentos do cliente. Para cliente o backend já filtra pelo usuário do token;
// o clienteId é enviado para que um admin também veja só os dele nesta tela.
export async function listarMeusAgendamentos(clienteId, { status = '' } = {}) {
    const params = {};
    if (status) params.status = status;
    if (/^[0-9a-fA-F]{24}$/.test(String(clienteId ?? ''))) params.clienteId = clienteId;
    const itens = await buscarTodas('/agendamentos', params);
    return itens.map(adaptarAgendamento);
}

// Admin: todos os agendamentos (opcionalmente de um dia e/ou status)
export async function listarAgendamentos({ data = '', status = '' } = {}) {
    const params = {};
    if (data) params.data = data;
    if (status) params.status = status;
    const itens = await buscarTodas('/agendamentos', params);
    return itens.map(adaptarAgendamento);
}

export async function buscarAgendamento(id) {
    const { data } = await api.get(`/agendamentos/${id}`);
    return adaptarAgendamento(data);
}

export async function criarAgendamento({ servico, data, hora, observacoes = '' }) {
    const { data: criado } = await api.post('/agendamentos', {
        servicoId: servico,
        dataHoraInicio: juntarDataHora(data, hora),
        observacoes: textoOuVazio(observacoes),
    });
    return adaptarAgendamento(criado);
}

export async function reagendar(id, { servico, data, hora, observacoes }) {
    const corpo = {};
    if (servico) corpo.servicoId = servico;
    if (data && hora) corpo.dataHoraInicio = juntarDataHora(data, hora);
    if (observacoes !== undefined) corpo.observacoes = textoOuVazio(observacoes);
    const { data: atualizado } = await api.put(`/agendamentos/${id}`, corpo);
    return adaptarAgendamento(atualizado);
}

// Transições permitidas de status (as mesmas validadas no backend)
const TRANSICOES = {
    pendente: ['confirmado', 'cancelado'],
    confirmado: ['concluido', 'cancelado'],
    concluido: [],
    cancelado: [],
};

export const transicoesPossiveis = (status) => TRANSICOES[status] ?? [];

// Cliente só cancela/altera com antecedência mínima (regra do backend)
export function podeCancelar(agendamento) {
    if (!transicoesPossiveis(agendamento.status).includes('cancelado')) return false;
    const inicio = new Date(agendamento.dataHoraInicio ?? juntarDataHora(agendamento.data, agendamento.hora));
    return inicio - Date.now() >= ANTECEDENCIA_CANCELAMENTO_HORAS * 3600000;
}

// Cancelar usa DELETE /agendamentos/:id (cliente ou admin);
// demais status (confirmado, concluido) usam PUT /agendamentos/:id/status (somente admin)
export async function alterarStatus(id, status) {
    if (status === 'cancelado') {
        const { data } = await api.delete(`/agendamentos/${id}`);
        return adaptarAgendamento(data.agendamento);
    }
    const { data } = await api.put(`/agendamentos/${id}/status`, { status });
    return adaptarAgendamento(data);
}
