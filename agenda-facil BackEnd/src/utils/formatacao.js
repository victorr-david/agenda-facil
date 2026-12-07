// Constantes e formatadores usados nas telas (substituem os de data/dadosIniciais.js, que era da API simulada)

export const STATUS = ['pendente', 'confirmado', 'concluido', 'cancelado'];

export const ROTULO_STATUS = {
    pendente: 'Pendente',
    confirmado: 'Confirmado',
    concluido: 'Concluído',
    cancelado: 'Cancelado',
};

// Mesmas regras configuradas no backend (.env). Usadas só para exibir textos/validar na tela;
// quem decide de verdade é a API.
export const HORARIO_ABERTURA = '09:00';
export const HORARIO_FECHAMENTO = '18:00';
export const ANTECEDENCIA_CANCELAMENTO_HORAS = 2;

// Fuso do estabelecimento (deve ser igual ao TZ_OFFSET do backend)
export const TZ_OFFSET = import.meta.env.VITE_TZ_OFFSET || '-03:00';

const pad = (n) => String(n).padStart(2, '0');

// "09:30" <-> 570 minutos (usado para calcular o horário de término no resumo)
export const paraMinutos = (h) => Number(h.slice(0, 2)) * 60 + Number(h.slice(3));
export const paraHora = (min) => `${pad(Math.floor(min / 60))}:${pad(min % 60)}`;

function offsetEmMinutos(offset) {
    const m = /^([+-])(\d{2}):(\d{2})$/.exec(offset);
    if (!m) return -180;
    return (m[1] === '-' ? -1 : 1) * (Number(m[2]) * 60 + Number(m[3]));
}
const OFFSET_MIN = offsetEmMinutos(TZ_OFFSET);

// ISO do backend -> { data: 'AAAA-MM-DD', hora: 'HH:MM' } no fuso do estabelecimento
export function separarDataHora(iso) {
    const d = new Date(new Date(iso).getTime() + OFFSET_MIN * 60000);
    return {
        data: `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`,
        hora: `${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}`,
    };
}

// { data, hora } -> ISO 8601 com fuso, formato aceito pelo backend (ex.: 2026-11-05T14:00:00-03:00)
export const juntarDataHora = (data, hora) => `${data}T${hora}:00${TZ_OFFSET}`;

// Hoje (AAAA-MM-DD) no fuso do estabelecimento
export const hojeISO = () => separarDataHora(new Date().toISOString()).data;

// Formata número como moeda brasileira (R$ 35,00)
export const formatarPreco = (n) => Number(n).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

// "2026-11-06" -> "sexta-feira, 6 de novembro"
export const formatarData = (d) =>
    new Date(`${d}T12:00`).toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });

export const formatarDuracao = (min) => (min >= 60 ? `${Math.floor(min / 60)}h${min % 60 ? ` ${min % 60}min` : ''}` : `${min} min`);
