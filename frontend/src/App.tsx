// frontend/src/App.tsx

import React, { useEffect, useRef, useState } from 'react'; // Importa o React e os hooks de efeito, referência e estado
import { BrowserRouter as Router, Routes, Route, Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom'; // Importa as ferramentas de rotas e navegação
import { ToastContainer } from 'react-toastify'; // Importa o container de notificações na tela
import 'react-toastify/dist/ReactToastify.css'; // Importa o estilo padrão das notificações

// Contexto de Autenticação
import { AuthProvider, useAuth } from './contexts/AuthContext'; // Importa o provedor e o hook de login
import { AUTH_UNAUTHORIZED_EVENT, AUTH_FORBIDDEN_EVENT } from './services/api'; // Importa os eventos de erro 401 e 403

// Layout shell com sidebar
import Layout from './components/Layout'; // Importa o layout padrão com menu lateral

// Páginas da aplicação
import Dashboard from './pages/Dashboard'; // Tela inicial com resumo
import Equipamentos from './pages/Equipamentos'; // Lista de equipamentos
import EquipamentoDetalhe from './pages/EquipamentoDetalhe'; // Detalhes de um equipamento
import Ordens from './pages/Ordens'; // Lista de ordens de serviço
import OrdemDetalhe from './pages/OrdemDetalhe'; // Detalhes de uma ordem
// @ts-ignore
import Usuarios from './pages/Usuarios'; // Tela de conta e usuários
import Login from './components/Login'; // Tela de login
import NotFound from './pages/NotFound'; // Tela 404 (página não encontrada)
import Unauthorized from './pages/Unauthorized'; // Tela 401 (sessão expirada)
import Forbidden from './pages/Forbidden'; // Tela 403 (acesso negado)

// Componente que protege as rotas internas: só deixa entrar quem estiver logado
function ProtectedRoute() {
  const { isAuthenticated, isLoading } = useAuth(); // Pega se está logado e se ainda está carregando

  if (isLoading) { // Enquanto verifica o login salvo:
    return ( // Mostra um ícone de carregamento na tela inteira
      <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-slate-900/60 backdrop-blur-xs text-white" role="status" aria-live="polite">
        <div className="h-9 w-9 animate-spin rounded-full border-3 border-slate-300 border-t-blue-500" aria-hidden="true" />
        <span className="sr-only">Carregando autenticação...</span>
      </div>
    );
  }

  return isAuthenticated ? <Outlet /> : <Navigate to="/login" replace />; // Se logado, mostra a rota; senão, manda para o login
}

// Mostra uma tela de carregamento rápida ao trocar de página
function PageLoadingOverlay() {
  const location = useLocation();
  const firstLoad = useRef(true);
  const [readyPath, setReadyPath] = useState<string | null>(null);

  useEffect(() => {
    const delay = firstLoad.current ? 700 : 500;
    firstLoad.current = false;
    const timeout = window.setTimeout(() => setReadyPath(location.pathname), delay);

    return () => window.clearTimeout(timeout);
  }, [location.pathname]);

  if (readyPath === location.pathname) return null;

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-slate-950/40 backdrop-blur-xs text-white" role="status" aria-live="polite">
      <div className="h-8 w-8 animate-spin rounded-full border-3 border-slate-300 border-t-blue-500" aria-hidden="true" />
      <span className="sr-only">Carregando página</span>
    </div>
  );
}

// Escuta erros de acesso (401 e 403) vindos da API e leva o usuário para a tela certa
function AuthUnauthorizedListener() {
  const navigate = useNavigate();

  useEffect(() => {
    const handleUnauthorized = () => {
      navigate('/401', { replace: true });
    };

    const handleForbidden = () => {
      navigate('/403');
    };

    window.addEventListener(AUTH_UNAUTHORIZED_EVENT, handleUnauthorized);
    window.addEventListener(AUTH_FORBIDDEN_EVENT, handleForbidden);
    return () => {
      window.removeEventListener(AUTH_UNAUTHORIZED_EVENT, handleUnauthorized);
      window.removeEventListener(AUTH_FORBIDDEN_EVENT, handleForbidden);
    };
  }, [navigate]);

  return null;
}

// Componente principal que junta o provedor de login, as rotas e as notificações
function App() {
  const [equipamentoSelecionado, setEquipamentoSelecionado] = useState<any>(null); // Guarda o equipamento escolhido para passar entre telas
  const [ordemSelecionada, setOrdemSelecionada] = useState<any>(null); // Guarda a ordem escolhida para passar entre telas

  return ( // Renderiza toda a estrutura de navegação
    <AuthProvider>
      <Router>
        <ToastContainer position="top-right" autoClose={3000} />
        <AuthUnauthorizedListener />
        <PageLoadingOverlay />
        <Routes>
          {/* Rota pública de Login, 401 e 403 */}
          <Route path="/login" element={<Login />} />
          <Route path="/401" element={<Unauthorized />} />
          <Route path="/403" element={<Forbidden />} />

          {/* Rotas Privadas */}
          <Route element={<ProtectedRoute />}>
            <Route path="/" element={<Layout />}>
              <Route
                index
                element={
                  <Dashboard
                    equipamentoSelecionado={equipamentoSelecionado}
                    ordemSelecionada={ordemSelecionada}
                  />
                }
              />
              <Route
                path="equipamentos"
                element={<Equipamentos onSelecionarEquipamento={setEquipamentoSelecionado} />}
              />
              <Route
                path="equipamentos/:id"
                element={
                  <EquipamentoDetalhe
                    equipamentoSelecionado={equipamentoSelecionado}
                    onAtualizarEquipamento={setEquipamentoSelecionado}
                  />
                }
              />
              <Route
                path="ordens"
                element={<Ordens onSelecionarOrdem={setOrdemSelecionada} />}
              />
              <Route
                path="ordens/:id"
                element={
                  <OrdemDetalhe
                    ordemSelecionada={ordemSelecionada}
                    onAtualizarOrdem={setOrdemSelecionada}
                  />
                }
              />
              <Route path="usuarios" element={<Usuarios />} />
            </Route>
          </Route>

          <Route path="*" element={<NotFound />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App; // Exporta o App para o main.jsx
