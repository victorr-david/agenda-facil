// Cliente HTTP (Axios) configurado para o backend AgendaFácil (Node + Express + MongoDB).
// Em desenvolvimento o Vite redireciona "/api" para http://localhost:3000 (ver vite.config.js).
// Para apontar para outro servidor, defina VITE_API_URL no arquivo .env do front.
import axios from 'axios';

export const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || '/api/v1',
    timeout: 15000,
});

// Envia o token JWT em toda requisição
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('af_token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
});

// Converte o erro do backend ({ erro, detalhes: [] }) em um Error com mensagem amigável
function normalizarErro(err) {
    if (axios.isCancel?.(err)) return err;
    const status = err.response?.status;
    const corpo = err.response?.data;
    let mensagem;
    if (!err.response) {
        mensagem = 'Não foi possível conectar ao servidor. Verifique se a API está rodando e tente novamente.';
    } else if (corpo?.erro) {
        const detalhes = Array.isArray(corpo.detalhes) ? corpo.detalhes.filter(Boolean) : [];
        mensagem = detalhes.length ? `${corpo.erro}: ${detalhes.join(' · ')}` : corpo.erro;
    } else {
        mensagem = `Erro inesperado (${status}). Tente novamente.`;
    }
    const e = new Error(mensagem);
    e.status = status ?? 0;
    e.detalhes = corpo?.detalhes ?? [];
    return e;
}

// Sessão expirada (401 numa rota autenticada): limpa os dados e manda para o login.
// Não redireciona no próprio login/cadastro, senão a página recarregaria ao errar a senha.
api.interceptors.response.use(
    (r) => r,
    (err) => {
        const url = err.config?.url ?? '';
        const ehRotaDeAuth = url.includes('/auth/login') || url.includes('/auth/register');
        if (err.response?.status === 401 && !ehRotaDeAuth && localStorage.getItem('af_token')) {
            localStorage.removeItem('af_token');
            localStorage.removeItem('af_usuario');
            if (window.location.pathname !== '/login') window.location.assign('/login');
        }
        return Promise.reject(normalizarErro(err));
    },
);
