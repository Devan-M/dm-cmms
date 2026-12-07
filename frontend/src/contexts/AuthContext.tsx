// frontend/src/contexts/AuthContext.tsx

import React, { createContext, useState, useContext, useEffect, useCallback } from 'react'; // Importa o React e os hooks de contexto/estado
import { // Importa funções e chaves da API
  apiRequest, // Função para chamar o backend
  ApiError, // Tipo de erro da API
  AUTH_UNAUTHORIZED_EVENT, // Evento de sessão expirada
  TOKEN_STORAGE_KEY, // Chave do token no navegador
  USER_STORAGE_KEY, // Chave do usuário no navegador
} from '../services/api';

export type Perfil = 'admin' | 'tecnico' | 'supervisor'; // Perfis possíveis no sistema

export interface User { // Formato dos dados do usuário logado
  id?: string; // ID do usuário
  _id?: string; // ID alternativo vindo do MongoDB
  email: string; // E-mail
  nome: string; // Nome completo
  perfil: Perfil; // Perfil de acesso
}

interface LoginResponse { // Formato da resposta do login
  sucesso: boolean; // Se deu certo
  mensagem: string; // Mensagem do servidor
  token: string; // Token JWT
  usuario: User; // Dados do usuário
}

interface ProfileResponse { // Formato da resposta ao buscar o próprio perfil
  sucesso: boolean; // Se deu certo
  usuario: User; // Dados atualizados do usuário
}

interface AuthContextType { // Tudo que o contexto de autenticação entrega para as telas
  user: User | null; // Usuário logado (ou null se não estiver logado)
  token: string | null; // Token JWT atual
  isAuthenticated: boolean; // Verdadeiro se estiver logado
  isLoading: boolean; // Verdadeiro enquanto verifica se já existe sessão salva
  isAdmin: boolean; // Verdadeiro se o usuário for administrador
  login: (email: string, senha: string) => Promise<void>; // Função para entrar
  logout: () => void; // Função para sair
  updateUser: (updatedUser: User) => void; // Função para atualizar os dados do usuário na tela
}

// Verifica se o token JWT já passou da validade lendo a data de expiração dele
function isTokenExpired(token: string): boolean {
  try { // Tenta ler o token
    const parts = token.split('.'); // Divide o token em 3 partes
    if (parts.length !== 3) return true; // Se não tiver 3 partes, considera inválido
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/'); // Converte o meio do token para base64 padrão
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '='); // Completa o tamanho do base64
    const payload = JSON.parse(atob(padded)); // Decodifica o JSON de dentro do token
    if (typeof payload.exp !== 'number') return false; // Se não tiver data de expiração, não expirou
    return payload.exp * 1000 <= Date.now(); // Compara a validade com a hora atual
  } catch { // Se der erro ao ler:
    return true; // Considera expirado/inválido
  }
}

const AuthContext = createContext<AuthContextType | undefined>(undefined); // Cria o contexto global de autenticação

// Provedor que envolve o sistema inteiro e guarda quem está logado
export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null); // Estado do usuário logado
  const [token, setToken] = useState<string | null>(null); // Estado do token JWT
  const [isLoading, setIsLoading] = useState<boolean>(true); // Começa carregando até checar o localStorage

  // Limpa o login do estado e do navegador
  const logout = useCallback(() => {
    setToken(null); // Zera o token
    setUser(null); // Zera o usuário
    localStorage.removeItem(TOKEN_STORAGE_KEY); // Remove o token salvo
    localStorage.removeItem(USER_STORAGE_KEY); // Remove o usuário salvo
  }, []);

  // Atualiza os dados do usuário logado (ex: após editar o próprio perfil)
  const updateUser = useCallback((updatedUser: User) => {
    setUser(updatedUser); // Atualiza no estado
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(updatedUser)); // Salva no navegador
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function restaurarSessao() {
      const storedToken = localStorage.getItem(TOKEN_STORAGE_KEY);
      const storedUserRaw = localStorage.getItem(USER_STORAGE_KEY);

      if (!storedToken || !storedUserRaw || isTokenExpired(storedToken)) {
        logout();
        if (!cancelled) setIsLoading(false);
        return;
      }

      let storedUser: User;
      try {
        storedUser = JSON.parse(storedUserRaw);
      } catch {
        logout();
        if (!cancelled) setIsLoading(false);
        return;
      }

      try {
        const res = await apiRequest<ProfileResponse>('/usuarios/me');
        if (!cancelled) {
          const freshUser = res.usuario || storedUser;
          setToken(storedToken);
          setUser(freshUser);
          localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(freshUser));
        }
      } catch (err) {
        const apiErr = err as ApiError;
        if (!cancelled) {
          if (apiErr.status) {
            logout();
          } else {
            setToken(storedToken);
            setUser(storedUser);
          }
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    restaurarSessao();
    return () => {
      cancelled = true;
    };
  }, [logout]);

  // Faz login na API e salva o token e o usuário no navegador
  const login = async (email: string, senha: string) => {
    const data = await apiRequest<LoginResponse>('/usuarios/auth/login', { // Envia e-mail e senha para o backend
      method: 'POST', // Método POST
      data: { email, senha }, // Credenciais
    });

    if (data.token && data.usuario) { // Se o backend devolveu token e usuário:
      setToken(data.token); // Salva o token no estado
      setUser(data.usuario); // Salva o usuário no estado
      localStorage.setItem(TOKEN_STORAGE_KEY, data.token); // Guarda o token no navegador
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(data.usuario)); // Guarda o usuário no navegador
    }
  };

  const isAdmin = user?.perfil === 'admin'; // Verifica se o usuário é administrador
  const isAuthenticated = !!token; // Verifica se existe um token ativo

  return ( // Entrega os dados e funções de login para todas as telas filhas
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated,
        isLoading,
        isAdmin,
        login,
        logout,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

// Hook prático para qualquer tela acessar os dados de login
export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext); // Lê o contexto
  if (!context) { // Se tentar usar fora do AuthProvider:
    throw new Error('useAuth deve ser utilizado dentro de um AuthProvider'); // Avisa do erro
  }
  return context; // Retorna os dados e funções de autenticação
};