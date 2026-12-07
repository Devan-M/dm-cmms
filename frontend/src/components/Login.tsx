// frontend/src/components/Login.tsx

import React, { useState, useEffect } from 'react'; // Importa o React e os hooks de estado e efeito
import { useNavigate } from 'react-router-dom'; // Importa o hook para trocar de página
import { toast } from 'react-toastify'; // Importa as notificações visuais
import { useAuth } from '../contexts/AuthContext'; // Importa a função de login e o estado de autenticação
import { Shield } from 'lucide-react'; // Importa o ícone de escudo

// Tela de entrada (Login) do sistema
const Login: React.FC = () => {
  const [email, setEmail] = useState(''); // Guarda o e-mail digitado
  const [senha, setSenha] = useState(''); // Guarda a senha digitada
  const [carregando, setCarregando] = useState(false); // Indica se está enviando o login

  const { login, isAuthenticated } = useAuth(); // Pega a função login e se já está autenticado
  const navigate = useNavigate(); // Hook para redirecionar

  // Se o usuário já estiver logado, manda direto para a página inicial
  useEffect(() => {
    if (isAuthenticated) { // Se já entrou:
      navigate('/'); // Vai para o Dashboard
    }
  }, [isAuthenticated, navigate]);

  // Função chamada ao enviar o formulário de login
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault(); // Evita recarregar a página
    setCarregando(true); // Ativa o carregamento no botão

    try { // Tenta fazer login
      await login(email, senha); // Chama a API de login pelo AuthContext
      toast.success('Login bem-sucedido!', { // Mostra notificação verde
        position: 'top-right', // Posição na tela
        autoClose: 3000, // Fecha em 3 segundos
      });
      navigate('/'); // Vai para a página inicial
    } catch (err: any) { // Se o login falhar:
      toast.error(err.message || 'Falha ao autenticar. Verifique seus dados.', { // Mostra notificação vermelha
        position: 'top-right', // Posição na tela
        autoClose: 5000, // Fecha em 5 segundos
      });
    } finally { // Sempre executa no final:
      setCarregando(false); // Desativa o carregamento do botão
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-950 p-4 font-sans text-slate-900">
      <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-white p-8 shadow-2xl">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 shadow-xs">
            <Shield size={28} />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Sistema DM-CMMS</h1>
          <p className="mt-1 text-sm text-slate-500">Gestão integrada de manutenção industrial</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label 
              htmlFor="email"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-700"
            >
              E-mail
            </label>
            <input 
              type="email" 
              id="email"
              value={email} 
              onChange={(e) => setEmail(e.target.value)} 
              required 
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 disabled:bg-slate-50"
              placeholder="seu@email.com"
              disabled={carregando}
            />
          </div>

          <div>
            <label 
              htmlFor="senha"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-700"
            >
              Senha
            </label>
            <input 
              type="password" 
              id="senha"
              value={senha} 
              onChange={(e) => setSenha(e.target.value)} 
              required 
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 disabled:bg-slate-50"
              placeholder="••••••••"
              disabled={carregando}
            />
          </div>

          <div className="pt-2">
            <button 
              type="submit" 
              className="flex w-full items-center justify-center rounded-lg bg-blue-600 py-2.5 px-4 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 transition"
              disabled={carregando}
            >
              {carregando ? 'Entrando...' : 'Entrar no Sistema'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Login;
