import { env } from '../config/env.js';

// Converte "-03:00" em minutos (-180)
function offsetEmMinutos(offset) {
  const m = /^([+-])(\d{2}):(\d{2})$/.exec(offset);
  if (!m) throw new Error(`TZ_OFFSET inválido: ${offset}`);
  return (m[1] === '-' ? -1 : 1) * (Number(m[2]) * 60 + Number(m[3]));
}

const OFFSET_MIN = offsetEmMinutos(env.tzOffset);

// Date "deslocada" para o fuso local; ler sempre com métodos getUTC*
const paraLocal = (data) => new Date(data.getTime() + OFFSET_MIN * 60000);

export const minutosDoDia = (data) => {
  const l = paraLocal(data);
  return l.getUTCHours() * 60 + l.getUTCMinutes();
};

export const diaLocal = (data) => paraLocal(data).toISOString().slice(0, 10);

export const formatarHora = (data) => {
  const l = paraLocal(data);
  const p = (n) => String(n).padStart(2, '0');
  return `${p(l.getUTCHours())}:${p(l.getUTCMinutes())}`;
};

// Intervalo [inicio, fim) de um dia "YYYY-MM-DD" no fuso configurado
export function intervaloDoDia(yyyyMmDd) {
  const inicio = new Date(`${yyyyMmDd}T00:00:00.000${env.tzOffset}`);
  return { inicio, fim: new Date(inicio.getTime() + 24 * 60 * 60 * 1000) };
}
