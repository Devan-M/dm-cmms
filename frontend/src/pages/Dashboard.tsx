// frontend/src/pages/Dashboard.tsx

import React, { useState, useEffect } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import { apiRequest } from '../services/api';
import { Wrench, ClipboardList, CheckCircle2, AlertOctagon, Info, ChevronDown, ChevronUp } from 'lucide-react';

interface DashboardProps {
  equipamentoSelecionado?: any;
  ordemSelecionada?: any;
}

const Dashboard: React.FC<DashboardProps> = ({ equipamentoSelecionado, ordemSelecionada }) => {
  const layoutData = useOutletContext<{ totalEq?: number; osAbertas?: number; user?: any }>();
  const [equipamentos, setEquipamentos] = useState<any[]>([]);
  const [ordens, setOrdens] = useState<any[]>([]);
  const [carregando, setCarregando] = useState<boolean>(true);
  const [expandedOsId, setExpandedOsId] = useState<string | null>(null);

  useEffect(() => {
    async function carregarDados() {
      try {
        setCarregando(true);
        const [resEquip, resOrdens] = await Promise.allSettled([
          apiRequest('/equipamentos'),
          apiRequest('/ordens'),
        ]);

        let listaEquip: any[] = [];
        if (resEquip.status === 'fulfilled') {
          const val = resEquip.value;
          listaEquip = Array.isArray(val) ? val : (val.dados || val.equipamentos || []);
          setEquipamentos(listaEquip);
        }

        if (resOrdens.status === 'fulfilled') {
          const val = resOrdens.value;
          setOrdens(Array.isArray(val) ? val : (val.dados || val.ordens || []));
        }
      } catch (erro) {
        console.error('Erro ao carregar dados do dashboard:', erro);
      } finally {
        setCarregando(false);
      }
    }

    carregarDados();
  }, []);

  const getNomeEquipamento = (os: any) => {
    if (os.nomeEquipamento) return os.nomeEquipamento;
    const eq = equipamentos.find(e => e._id === os.equipamento || e.codigo === os.codigoEquipamento);
    if (eq) return `${eq.codigo} — ${eq.nome}`;
    if (os.codigoEquipamento) return os.codigoEquipamento;
    return 'Equipamento';
  };

  const totalEq = equipamentos.length;
  const emOperacao = equipamentos.filter((e) => e.status === 'Operacional').length;
  const emManutencao = equipamentos.filter((e) => e.status === 'Em Manutenção').length;
  const osAbertas = ordens.filter((o) => o.status === 'Em Aberto' || o.status === 'Em Andamento').length;

  const hoje = new Date().toLocaleDateString('pt-BR', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const getCriticidadeBadge = (criticidade: string) => {
    const val = String(criticidade || 'baixa').toLowerCase();
    if (val.includes('crit')) {
      return 'bg-rose-50 text-rose-700 border-rose-200';
    }
    if (val.includes('alt')) {
      return 'bg-amber-50 text-amber-700 border-amber-200';
    }
    if (val.includes('med')) {
      return 'bg-blue-50 text-blue-700 border-blue-200';
    }
    return 'bg-slate-100 text-slate-700 border-slate-200';
  };

  const getStatusBadge = (status: string) => {
    if (status === 'Operacional' || status === 'Concluída') {
      return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    }
    if (status === 'Em Aberto' || status === 'Pendente') {
      return 'bg-amber-50 text-amber-700 border-amber-200';
    }
    if (status === 'Em Andamento') {
      return 'bg-sky-50 text-sky-700 border-sky-200';
    }
    return 'bg-rose-50 text-rose-700 border-rose-200';
  };

  return (
    <div className="space-y-6">
      {/* Cabeçalho */}
      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">Dashboard</h2>
          <p className="text-sm capitalize text-slate-500">Visão geral do sistema de manutenção — {hoje}</p>
        </div>
      </div>

      {carregando ? (
        <div className="flex items-center justify-center p-12 text-sm text-slate-500">
          Carregando indicadores da API...
        </div>
      ) : (
        <>
          {/* Grid de Indicadores */}
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4" aria-label="Indicadores do dashboard">
            {/* Card 1 */}
            <article className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Total Ativos</p>
                <p className="mt-1 text-2xl font-bold text-slate-900">{totalEq}</p>
                <span className="text-xs text-slate-400">Ativos cadastrados</span>
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                <Wrench size={22} />
              </div>
            </article>

            {/* Card 2 */}
            <article className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">OS Abertas</p>
                <p className="mt-1 text-2xl font-bold text-amber-600">{osAbertas}</p>
                <span className="text-xs text-slate-400">Requerem atenção</span>
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                <ClipboardList size={22} />
              </div>
            </article>

            {/* Card 3 */}
            <article className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Em Operação</p>
                <p className="mt-1 text-2xl font-bold text-emerald-600">{emOperacao}</p>
                <span className="text-xs text-slate-400">Disponibilidade total</span>
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                <CheckCircle2 size={22} />
              </div>
            </article>

            {/* Card 4 */}
            <article className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Em Manutenção</p>
                <p className="mt-1 text-2xl font-bold text-rose-600">{emManutencao}</p>
                <span className="text-xs text-slate-400">Aguardando retorno</span>
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
                <AlertOctagon size={22} />
              </div>
            </article>
          </section>

          {/* Grid de 2 colunas: Tabela OS Recentes + Sidebar Equipamentos */}
          <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <div className="space-y-6 lg:col-span-2">
              <article className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
                <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/50 px-6 py-4">
                  <div>
                    <h3 className="text-base font-semibold text-slate-900">Ordens de Serviço Recentes</h3>
                    <p className="text-xs text-slate-500">Últimas movimentações do sistema</p>
                  </div>
                  <Link className="text-xs font-semibold text-blue-600 hover:text-blue-700" to="/ordens">
                    Ver todas &rarr;
                  </Link>
                </div>

                {/* Mobile Cards */}
                <div className="divide-y divide-slate-100 min-[1000px]:hidden">
                  {ordens.slice(0, 5).map((os) => {
                    const osId = String(os._id || os.id);
                    const numOS = os.numero || osId.slice(-4);
                    const isExpanded = expandedOsId === osId;

                    return (
                      <div key={osId} className="p-4 space-y-3">
                        <div className="flex items-center justify-between gap-2">
                          <div className="min-w-0">
                            <Link to={`/ordens/${osId}`} className="text-sm font-semibold text-blue-600 hover:underline">
                              #{numOS}
                            </Link>
                            <p className="truncate text-sm font-medium text-slate-800">{getNomeEquipamento(os)}</p>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <span className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium ${getStatusBadge(os.status)}`}>
                              {os.status}
                            </span>
                            <button
                              type="button"
                              onClick={() => setExpandedOsId(isExpanded ? null : osId)}
                              className="rounded-lg border border-slate-200 p-1.5 text-slate-500 hover:bg-slate-50"
                              aria-expanded={isExpanded}
                              aria-label="Mostrar detalhes da OS"
                            >
                              {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                            </button>
                          </div>
                        </div>

                        {isExpanded && (
                          <div className="grid grid-cols-2 gap-2 rounded-lg bg-slate-50 p-3 text-xs text-slate-600">
                            <div>
                              <span className="block text-[10px] font-semibold uppercase text-slate-400">Tipo</span>
                              <span className="font-medium text-slate-800">{os.tipo || 'Corretiva'}</span>
                            </div>
                            <div>
                              <span className="block text-[10px] font-semibold uppercase text-slate-400">Prioridade</span>
                              <span className={`mt-0.5 inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium ${getCriticidadeBadge(os.prioridade)}`}>
                                {os.prioridade || 'Normal'}
                              </span>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                  {ordens.length === 0 && (
                    <div className="px-6 py-8 text-center text-sm text-slate-400">
                      Nenhuma ordem de serviço cadastrada.
                    </div>
                  )}
                </div>

                {/* Desktop Table */}
                <div className="hidden min-[1000px]:block overflow-x-auto">
                  <table className="w-full text-left text-sm text-slate-600">
                    <thead className="border-b border-slate-100 bg-slate-50/80 text-xs font-semibold uppercase tracking-wider text-slate-500">
                      <tr>
                        <th className="px-6 py-3">Nº OS</th>
                        <th className="px-6 py-3">Equipamento</th>
                        <th className="px-6 py-3">Tipo</th>
                        <th className="px-6 py-3">Prioridade</th>
                        <th className="px-6 py-3">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {ordens.slice(0, 5).map((os) => {
                        const numOS = os.numero || String(os.id || os._id || '0').slice(-4);
                        return (
                          <tr key={os._id || os.id} className="hover:bg-slate-50/60 transition">
                            <td className="px-6 py-3.5 font-medium text-blue-600">
                              <Link to={`/ordens/${os._id || os.id}`} className="hover:underline">
                                #{numOS}
                              </Link>
                            </td>
                            <td className="px-6 py-3.5 font-medium text-slate-800">
                              {getNomeEquipamento(os)}
                            </td>
                            <td className="px-6 py-3.5 text-slate-600">{os.tipo || 'Corretiva'}</td>
                            <td className="px-6 py-3.5">
                              <span className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium ${getCriticidadeBadge(os.prioridade)}`}>
                                {os.prioridade || 'Normal'}
                              </span>
                            </td>
                            <td className="px-6 py-3.5">
                              <span className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium ${getStatusBadge(os.status)}`}>
                                {os.status}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                      {ordens.length === 0 && (
                        <tr>
                          <td colSpan={5} className="px-6 py-8 text-center text-sm text-slate-400">
                            Nenhuma ordem de serviço cadastrada.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </article>

              {/* Box de alerta */}
              <article className="flex items-start gap-3.5 rounded-xl border border-amber-200 bg-amber-50/70 p-4 text-amber-900 shadow-xs">
                <Info size={20} className="mt-0.5 shrink-0 text-amber-600" />
                <div>
                  <h3 className="text-sm font-semibold text-amber-900">Atenção à manutenção preventiva</h3>
                  <p className="mt-0.5 text-xs text-amber-800/90 leading-relaxed">
                    A realização regular das rotinas preventivas reduz paradas inesperadas e garante maior durabilidade aos ativos do parque industrial.
                  </p>
                </div>
              </article>
            </div>

            {/* Coluna Lateral: Equipamentos Recentes */}
            <aside>
              <article className="rounded-xl border border-slate-200 bg-white shadow-xs">
                <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/50 px-6 py-4">
                  <div>
                    <h3 className="text-base font-semibold text-slate-900">Equipamentos</h3>
                    <p className="text-xs text-slate-500">Últimos ativos cadastrados</p>
                  </div>
                  <Link className="text-xs font-semibold text-blue-600 hover:text-blue-700" to="/equipamentos">
                    Ver todos &rarr;
                  </Link>
                </div>

                <ul className="divide-y divide-slate-100 p-2">
                  {equipamentos.slice(0, 6).map((eq) => (
                    <li key={eq.id || eq._id} className="p-3 hover:bg-slate-50/70 rounded-lg transition">
                      <div className="flex items-center justify-between">
                        <div className="min-w-0 pr-2">
                          <Link to={`/equipamentos/${eq._id || eq.id}`} className="truncate block font-medium text-slate-800 hover:text-blue-600">
                            {eq.nome}
                          </Link>
                          <span className="text-xs text-slate-500">{eq.codigo} — {eq.setor}</span>
                        </div>
                        <span className={`shrink-0 inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium ${getStatusBadge(eq.status)}`}>
                          {eq.status}
                        </span>
                      </div>
                    </li>
                  ))}
                  {equipamentos.length === 0 && (
                    <li className="p-6 text-center text-xs text-slate-400">
                      Nenhum equipamento cadastrado.
                    </li>
                  )}
                </ul>
              </article>
            </aside>
          </section>
        </>
      )}
    </div>
  );
};

export default Dashboard;
