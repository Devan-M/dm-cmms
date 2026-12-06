// frontend/src/contexts/AuthContext.tsx

import React, { createContext, useState, useContext, useEffect, useCallback } from 'react';
import {
  apiRequest,
  ApiError,
  AUTH_UNAUTHORIZED_EVENT,
  TOKEN_STORAGE_KEY,
  USER_STORAGE_KEY,
} from '../services/api';

export type Perfil = 'admin' | 'tecnico' | 'supervisor';

export interface User {
  id?: string;
  _id?: string;
  email: string;
  nome: string;
  perfil: Perfil;
}

interface LoginResponse {
  sucesso: boolean;
  mensagem: string;
  token: string;
  usuario: User;
}

interface ProfileResponse {
  sucesso: boolean;
  usuario: User;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isAdmin: boolean;
  login: (email: string, senha: string) => Promise<void>;
  logout: () => void;
  updateUser: (updatedUser: User) => void;
}

function isTokenExpired(token: string): boolean {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return true;
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');
    const payload = JSON.parse(atob(padded));
    if (typeof payload.exp !== 'number') return false;
    return payload.exp * 1000 <= Date.now();
  } catch {
    return true;
  }
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const logout = useCallback(() => {
    setToken(null);
    setUser(null);
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    localStorage.removeItem(USER_STORAGE_KEY);
  }, []);

  const updateUser = useCallback((updatedUser: User) => {
    setUser(updatedUser);
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(updatedUser));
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

  const login = async (email: string, senha: string) => {
    const data = await apiRequest<LoginResponse>('/usuarios/auth/login', {
      method: 'POST',
      data: { email, senha },
    });

    if (data.token && data.usuario) {
      setToken(data.token);
      setUser(data.usuario);
      localStorage.setItem(TOKEN_STORAGE_KEY, data.token);
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(data.usuario));
    }
  };

  const isAdmin = user?.perfil === 'admin';
  const isAuthenticated = !!token;

  return (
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

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth deve ser utilizado dentro de um AuthProvider');
  }
  return context;
};