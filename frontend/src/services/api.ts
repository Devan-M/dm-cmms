// frontend/src/services/api.ts

import axios, { AxiosRequestConfig, Method } from 'axios'; // Importa o Axios para fazer chamadas HTTP à API

export const TOKEN_STORAGE_KEY = 'dm_cmms_token'; // Nome da chave onde o token fica salvo no navegador
export const USER_STORAGE_KEY = 'dm_cmms_user'; // Nome da chave onde os dados do usuário ficam salvos
export const AUTH_UNAUTHORIZED_EVENT = 'auth:unauthorized'; // Evento disparado quando o login expira (erro 401)
export const AUTH_FORBIDDEN_EVENT = 'auth:forbidden'; // Evento disparado quando falta permissão (erro 403)

export interface ApiError extends Error { // Tipo de erro personalizado que inclui o código HTTP
  status?: number; // Código HTTP (ex: 400, 401, 403, 404, 500)
}

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api'; // Endereço base da API do backend

// Cria a instância principal do Axios já apontando para a API
export const api = axios.create({
  baseURL: API_BASE_URL, // URL base de todas as requisições
  headers: { // Cabeçalhos padrão
    'Content-Type': 'application/json', // Informa que os dados vão em formato JSON
  },
});

// Antes de cada requisição sair, coloca o token JWT no cabeçalho se o usuário estiver logado
api.interceptors.request.use(
  (config) => { // Função executada antes de enviar a requisição
    const token = localStorage.getItem(TOKEN_STORAGE_KEY); // Busca o token salvo no navegador
    if (token) { // Se existir token:
      config.headers.Authorization = `Bearer ${token}`; // Anexa no cabeçalho Authorization
    }
    return config; // Segue com a requisição
  },
  (error) => Promise.reject(error) // Se der erro ao montar a requisição, repassa o erro
);

// Quando a resposta volta da API, trata erros globais (401, 403) e padroniza a mensagem de erro
api.interceptors.response.use(
  (response) => response, // Se a resposta deu certo, devolve normalmente
  (error) => { // Se a API retornou erro:
    const status: number | undefined = error.response?.status; // Pega o código HTTP do erro
    const isLoginRequest = Boolean(error.config?.url?.includes('/auth/login')); // Verifica se o erro veio da tela de login

    if (status === 401 && !isLoginRequest) { // Se deu 401 fora do login (sessão expirada):
      localStorage.removeItem(TOKEN_STORAGE_KEY); // Apaga o token salvo
      localStorage.removeItem(USER_STORAGE_KEY); // Apaga os dados do usuário salvos
      window.dispatchEvent(new Event(AUTH_UNAUTHORIZED_EVENT)); // Avisa o App para ir para a tela 401
    }

    if (status === 403 && !isLoginRequest) { // Se deu 403 (sem permissão):
      window.dispatchEvent(new Event(AUTH_FORBIDDEN_EVENT)); // Avisa o App para ir para a tela 403
    }

    const mensagem = // Escolhe a melhor mensagem de erro disponível
      error.response?.data?.mensagem || // Mensagem padrão do nosso backend
      error.response?.data?.error || // Mensagem alternativa
      error.message || // Mensagem técnica do Axios
      'Ocorreu um erro na requisição'; // Mensagem genérica de último caso

    const apiError: ApiError = Object.assign(new Error(mensagem), { status }); // Cria o erro com mensagem e status
    return Promise.reject(apiError); // Rejeita a chamada com esse erro padronizado
  }
);

interface RequestOptions extends AxiosRequestConfig { // Opções aceitas pela função apiRequest
  data?: any; // Dados enviados no corpo (POST, PUT, PATCH)
  method?: Method | string; // Método HTTP (GET, POST, PUT, DELETE, etc.)
}

// Função prática para chamar a API em qualquer tela do frontend
export async function apiRequest<T = any>(endpoint: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', data, ...restConfig } = options; // Usa GET como padrão se não informar o método

  const response = await api.request<T>({ // Faz a requisição usando a instância configurada do Axios
    url: endpoint, // Caminho da rota (ex: '/equipamentos')
    method: method as Method, // Método HTTP
    data, // Dados enviados
    ...restConfig, // Outras configurações extras (como params)
  });

  return response.data; // Devolve apenas os dados da resposta
}

export default api;
