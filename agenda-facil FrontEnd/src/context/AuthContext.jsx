import { createContext, useContext, useEffect, useState } from 'react';
import * as api from '../services/agendaApi';

const AuthContext = createContext(null);

function lerUsuario() {
    try {
        // Só considera logado se também houver token salvo
        if (!localStorage.getItem('af_token')) return null;
        return JSON.parse(localStorage.getItem('af_usuario'));
    } catch {
        return null;
    }
}

export function AuthProvider({ children }) {
    // Estado global: quem está logado (recupera do localStorage ao recarregar)
    const [usuario, setUsuario] = useState(lerUsuario);

    // Ao abrir o app com sessão salva, confirma o token com o backend (GET /auth/me).
    // Token expirado/inválido -> o interceptor do Axios limpa a sessão.
    useEffect(() => {
        if (!localStorage.getItem('af_token')) return;
        let ativo = true;
        api.usuarioLogado()
            .then((u) => {
                if (!ativo) return;
                localStorage.setItem('af_usuario', JSON.stringify(u));
                setUsuario(u);
            })
            .catch((err) => {
                if (ativo && err.status === 401) setUsuario(null);
            });
        return () => {
            ativo = false;
        };
    }, []);

    function guardarSessao({ token, usuario }) {
        localStorage.setItem('af_token', token);
        localStorage.setItem('af_usuario', JSON.stringify(usuario));
        setUsuario(usuario);
        return usuario;
    }

    async function entrar(email, senha) {
        return guardarSessao(await api.login(email, senha));
    }

    async function cadastrar(dados) {
        return guardarSessao(await api.cadastrar(dados));
    }

    function sair() {
        localStorage.removeItem('af_token');
        localStorage.removeItem('af_usuario');
        setUsuario(null);
    }

    const ehAdmin = usuario?.perfil === 'admin';

    return (
        <AuthContext.Provider value={{ usuario, ehAdmin, entrar, cadastrar, sair }}>
            {children}
        </AuthContext.Provider>
    );
}

// Hook personalizado: evita importar useContext + AuthContext em todo lugar
// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
    return useContext(AuthContext);
}
