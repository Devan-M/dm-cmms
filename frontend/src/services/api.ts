// frontend/src/services/api.ts

import axios, { AxiosRequestConfig, Method } from 'axios';

export const TOKEN_STORAGE_KEY = 'dm_cmms_token';
export const USER_STORAGE_KEY = 'dm_cmms_user';
export const AUTH_UNAUTHORIZED_EVENT = 'auth:unauthorized';
export const AUTH_FORBIDDEN_EVENT = 'auth:forbidden';

export interface ApiError extends Error {
  status?: number;
}

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api';

/**
 * Instância configurada do Axios para comunicação com o backend
 */
export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Interceptor para anexar automaticamente o token JWT salvo no localStorage
 */
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

/**
 * Interceptor de resposta para tratar 401 e extrair mensagens de erro da API de forma padronizada
 */
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status: number | undefined = error.response?.status;
    const isLoginRequest = Boolean(error.config?.url?.includes('/auth/login'));

    if (status === 401 && !isLoginRequest) {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
      localStorage.removeItem(USER_STORAGE_KEY);
      window.dispatchEvent(new Event(AUTH_UNAUTHORIZED_EVENT));
    }

    if (status === 403 && !isLoginRequest) {
      window.dispatchEvent(new Event(AUTH_FORBIDDEN_EVENT));
    }

    const mensagem =
      error.response?.data?.mensagem ||
      error.response?.data?.error ||
      error.message ||
      'Ocorreu um erro na requisição';

    const apiError: ApiError = Object.assign(new Error(mensagem), { status });
    return Promise.reject(apiError);
  }
);

interface RequestOptions extends AxiosRequestConfig {
  data?: any;
  method?: Method | string;
}

/**
 * Função utilitária para manter compatibilidade com as chamadas existentes
 * e suportar requisições genéricas usando Axios
 */
export async function apiRequest<T = any>(endpoint: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', data, ...restConfig } = options;

  const response = await api.request<T>({
    url: endpoint,
    method: method as Method,
    data,
    ...restConfig,
  });

  return response.data;
}

export default api;
