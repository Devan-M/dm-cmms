import React from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, Home } from 'lucide-react';

/**
 * Página: 404 — Not Found com Tailwind CSS
 */
function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 p-6 text-center">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-amber-50 text-amber-500">
          <AlertTriangle size={36} />
        </div>

        <p className="text-4xl font-extrabold tracking-tight text-slate-900">404</p>
        <h1 className="mt-2 text-xl font-bold text-slate-800">Página não encontrada</h1>
        <p className="mt-2 text-sm text-slate-500">
          A rota que você tentou acessar não existe neste sistema.<br />
          Verifique o endereço ou retorne ao painel principal.
        </p>

        <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
          <Link
            to="/"
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 transition"
          >
            <Home size={16} />
            Ir para o Dashboard
          </Link>
          <Link
            to="/equipamentos"
            className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-xs hover:bg-slate-50 transition"
          >
            Ver Equipamentos
          </Link>
        </div>

        <p className="mt-6 text-xs text-slate-400">
          Rotas disponíveis:{' '}
          <Link to="/" className="text-blue-600 hover:underline">Dashboard</Link>,{' '}
          <Link to="/equipamentos" className="text-blue-600 hover:underline">Equipamentos</Link>,{' '}
          <Link to="/ordens" className="text-blue-600 hover:underline">Ordens de Serviço</Link>
        </p>
      </div>
    </div>
  );
}

export default NotFound;
