// frontend/src/App.tsx

import React, { useEffect, useRef, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

// Contexto de Autenticação
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { AUTH_UNAUTHORIZED_EVENT, AUTH_FORBIDDEN_EVENT } from './services/api';

// Layout shell com sidebar
import Layout from './components/Layout';

// Páginas da aplicação
import Dashboard from './pages/Dashboard';
import Equipamentos from './pages/Equipamentos';
import EquipamentoDetalhe from './pages/EquipamentoDetalhe';
import Ordens from './pages/Ordens';
import OrdemDetalhe from './pages/OrdemDetalhe';
// @ts-ignore
import Usuarios from './pages/Usuarios';
import Login from './components/Login';
import NotFound from './pages/NotFound';
import Unauthorized from './pages/Unauthorized';
import Forbidden from './pages/Forbidden';

/**
 * Componente de Rota Protegida (Rotas Privadas)
 */
function ProtectedRoute() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-slate-900/60 backdrop-blur-xs text-white" role="status" aria-live="polite">
        <div className="h-9 w-9 animate-spin rounded-full border-3 border-slate-300 border-t-blue-500" aria-hidden="true" />
        <span className="sr-only">Carregando autenticação...</span>
      </div>
    );
  }

  return isAuthenticated ? <Outlet /> : <Navigate to="/login" replace />;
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

function App() {
  const [equipamentoSelecionado, setEquipamentoSelecionado] = useState<any>(null);
  const [ordemSelecionada, setOrdemSelecionada] = useState<any>(null);

  return (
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

export default App;
