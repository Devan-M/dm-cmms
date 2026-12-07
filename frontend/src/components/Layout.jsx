import React, { useState, useEffect } from 'react'; // Importa o React e os hooks de estado e efeito
import { NavLink, Outlet, useNavigate, useLocation } from 'react-router-dom'; // Importa ferramentas de navegação e links do menu
import {
  Wrench,
  LayoutDashboard,
  Settings,
  ClipboardList,
  UserRound,
  LogOut,
  Menu,
  X,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react'; // Importa os ícones do menu lateral
import { useAuth } from '../contexts/AuthContext'; // Importa os dados do usuário logado e a função de sair
import { apiRequest } from '../services/api'; // Importa a função para chamar a API

// Estrutura padrão das telas internas: menu lateral + área principal de conteúdo
function Layout() {
  const navigate = useNavigate(); // Hook para trocar de página
  const location = useLocation(); // Hook para saber em qual página o usuário está
  const { user, logout } = useAuth(); // Pega o usuário logado e a função logout
  const [menuAberto, setMenuAberto] = useState(false); // Controla o menu aberto no celular
  const [sidebarColapsada, setSidebarColapsada] = useState(false); // Controla se o menu lateral está recolhido no computador

  const [totalEq, setTotalEq] = useState(0); // Guarda o total de equipamentos para mostrar no menu
  const [osAbertas, setOsAbertas] = useState(0); // Guarda o total de ordens abertas para mostrar no menu

  // Busca os totais de equipamentos e ordens sempre que muda de página
  useEffect(() => {
    async function carregarTotais() {
      try { // Tenta buscar os dados
        const [resEq, resOs] = await Promise.allSettled([ // Faz as duas buscas ao mesmo tempo
          apiRequest('/equipamentos'), // Busca equipamentos
          apiRequest('/ordens') // Busca ordens
        ]);

        if (resEq.status === 'fulfilled') { // Se a busca de equipamentos deu certo:
          const dadosEq = Array.isArray(resEq.value) ? resEq.value : (resEq.value.dados || resEq.value.equipamentos || []); // Extrai a lista
          setTotalEq(dadosEq.length); // Atualiza o contador de equipamentos
        }

        if (resOs.status === 'fulfilled') { // Se a busca de ordens deu certo:
          const dadosOs = Array.isArray(resOs.value) ? resOs.value : (resOs.value.dados || resOs.value.ordens || []); // Extrai a lista
          const abertas = dadosOs.filter((o) => o.status === 'Em Aberto' || o.status === 'Em Andamento').length; // Conta quantas estão abertas
          setOsAbertas(abertas); // Atualiza o contador de ordens abertas
        }
      } catch (err) {
        console.error('Erro ao atualizar contadores da barra lateral:', err);
      }
    }

    carregarTotais();
    const intervalo = setInterval(carregarTotais, 10000);
    return () => clearInterval(intervalo);
  }, [location.pathname]);

  const sair = () => {
    logout();
    navigate('/login', { replace: true });
  };

  const navItemClasses = ({ isActive }) =>
    `flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
      isActive
        ? 'bg-blue-600 text-white shadow-sm'
        : 'text-slate-400 hover:bg-slate-800/80 hover:text-white'
    } ${sidebarColapsada ? 'justify-center px-0' : ''}`;

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900 font-sans">
      {/* Sidebar Lateral */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex flex-col justify-between border-r border-slate-800 bg-slate-950 p-4 text-slate-300 transition-all duration-300 ease-in-out md:static ${
          sidebarColapsada ? 'w-20' : 'w-64'
        } ${menuAberto ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}`}
      >
        <div>
          {/* Brand header */}
          <div className="relative mb-6 flex items-center gap-3 border-b border-slate-800 pb-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-blue-500 text-white shadow-sm">
              <Wrench size={20} />
            </div>
            {!sidebarColapsada && (
              <div className="min-w-0 flex-1 overflow-hidden">
                <h1 className="truncate text-base font-bold text-white tracking-tight">DM-CMMS</h1>
                <p className="truncate text-xs text-slate-400">Gestão de Manutenção</p>
              </div>
            )}
            <button
              type="button"
              onClick={() => setSidebarColapsada((v) => !v)}
              className="hidden md:flex h-7 w-7 items-center justify-center rounded-lg border border-slate-700 bg-slate-900 text-slate-400 hover:bg-slate-800 hover:text-white transition"
              aria-label={sidebarColapsada ? 'Expandir sidebar' : 'Recolher sidebar'}
              title={sidebarColapsada ? 'Expandir sidebar' : 'Recolher sidebar'}
            >
              {sidebarColapsada ? <ChevronRight size={15} /> : <ChevronLeft size={15} />}
            </button>
          </div>

          {/* Navegação */}
          <nav aria-label="Navegação principal">
            <ul className="space-y-1.5">
              <li>
                <NavLink to="/" end title="Dashboard" onClick={() => setMenuAberto(false)} className={navItemClasses}>
                  <LayoutDashboard size={18} className="shrink-0" />
                  {!sidebarColapsada && <span>Dashboard</span>}
                </NavLink>
              </li>
              <li>
                <NavLink to="/equipamentos" title="Equipamentos" onClick={() => setMenuAberto(false)} className={navItemClasses}>
                  <Settings size={18} className="shrink-0" />
                  {!sidebarColapsada && <span>Equipamentos</span>}
                </NavLink>
              </li>
              <li>
                <NavLink to="/ordens" title="Ordens de Serviço" onClick={() => setMenuAberto(false)} className={navItemClasses}>
                  <ClipboardList size={18} className="shrink-0" />
                  {!sidebarColapsada && <span>Ordens de Serviço</span>}
                </NavLink>
              </li>
              <li>
                <NavLink to="/usuarios" title="Minha Conta" onClick={() => setMenuAberto(false)} className={navItemClasses}>
                  <UserRound size={18} className="shrink-0" />
                  {!sidebarColapsada && <span>Minha Conta</span>}
                </NavLink>
              </li>
            </ul>
          </nav>
        </div>

        {/* Rodapé da Sidebar: Conta e KPIs */}
        <div className="space-y-4 border-t border-slate-800/80 pt-4">
          <div className="flex items-center justify-between gap-2 rounded-lg bg-slate-900/60 p-2.5">
            {!sidebarColapsada && (
              <span className="truncate text-xs font-medium text-slate-300" title={user?.nome || 'Conta'}>
                {user?.nome || 'Conta'}
              </span>
            )}
            <button
              type="button"
              onClick={sair}
              title="Sair"
              aria-label="Sair"
              className={`flex items-center gap-1.5 text-xs text-rose-400 hover:text-rose-300 transition ${
                sidebarColapsada ? 'mx-auto' : ''
              }`}
            >
              <LogOut size={16} />
              {!sidebarColapsada && <span>Sair</span>}
            </button>
          </div>

          {!sidebarColapsada && (
            <div className="grid grid-cols-2 gap-2 text-center text-xs">
              <div className="rounded-lg bg-slate-900 p-2">
                <span className="block text-[10px] uppercase tracking-wider text-slate-400">Ativos</span>
                <span className="text-sm font-semibold text-white">{totalEq}</span>
              </div>
              <div className="rounded-lg bg-slate-900 p-2">
                <span className="block text-[10px] uppercase tracking-wider text-slate-400">OS Abertas</span>
                <span className="text-sm font-semibold text-amber-400">{osAbertas}</span>
              </div>
            </div>
          )}
        </div>
      </aside>

      {/* Botão Mobile */}
      <button
        type="button"
        className="fixed bottom-4 right-4 z-50 flex h-12 w-12 items-center justify-center rounded-full bg-blue-600 text-white shadow-lg md:hidden hover:bg-blue-700 transition"
        aria-label={menuAberto ? 'Fechar menu de navegação' : 'Abrir menu de navegação'}
        aria-expanded={menuAberto}
        onClick={() => setMenuAberto((v) => !v)}
      >
        {menuAberto ? <X size={22} /> : <Menu size={22} />}
      </button>

      {/* Backdrop Mobile */}
      {menuAberto && (
        <div
          className="fixed inset-0 z-30 bg-slate-950/60 backdrop-blur-xs md:hidden"
          onClick={() => setMenuAberto(false)}
        />
      )}

      {/* Conteúdo Principal */}
      <div className="flex flex-1 flex-col overflow-hidden">
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <Outlet context={{ totalEq, osAbertas, user, recarregarTotais: () => carregarTotais() }} />
        </main>

        <footer className="border-t border-slate-200/80 bg-white py-3.5 text-center text-xs text-slate-500">
          <p>DM-CMMS — Sistema de Gestão de Manutenção &copy; 2026</p>
        </footer>
      </div>
    </div>
  );
}

export default Layout;
