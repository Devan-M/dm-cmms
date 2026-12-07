// frontend/src/pages/OrdemDetalhe.tsx

import React, { useState, useEffect } from 'react'; // Importa o React e os hooks de estado e efeito
import { useParams, Link, useNavigate } from 'react-router-dom'; // Importa ferramentas para ler o ID da URL e navegar
import { ArrowLeft, ClipboardList, Edit3, Save, X, Trash2, Check, ArrowRight } from 'lucide-react'; // Importa os ícones da tela
import { apiRequest } from '../services/api'; // Importa a função para chamar a API
import { toast } from 'react-toastify'; // Importa as notificações visuais

interface OrdemDetalheProps { // Propriedades recebidas do App.tsx
  ordemSelecionada?: any; // Ordem passada pela lista
  onAtualizarOrdem?: (os: any) => void; // Função para atualizar a ordem selecionada
}

// Tela de detalhes, avanço de status, edição e exclusão de uma Ordem de Serviço
const OrdemDetalhe: React.FC<OrdemDetalheProps> = ({ ordemSelecionada, onAtualizarOrdem }) => {
  const { id } = useParams<{ id: string }>(); // Pega o ID da ordem da URL
  const navigate = useNavigate(); // Hook para voltar ou trocar de página

  const [ordem, setOrdem] = useState<any>( // Usa a ordem recebida por props se o ID bater
    ordemSelecionada && (ordemSelecionada._id === id || ordemSelecionada.id === id)
      ? ordemSelecionada
      : null
  );
  const [carregando, setCarregando] = useState<boolean>(true); // Indica se ainda está carregando

  // Campos usados quando o usuário clica em Editar
  const [editando, setEditando] = useState<boolean>(false); // Controla se o modo de edição está aberto
  const [tipo, setTipo] = useState(''); // Tipo da ordem
  const [prioridade, setPrioridade] = useState(''); // Prioridade
  const [responsavel, setResponsavel] = useState(''); // Técnico responsável
  const [status, setStatus] = useState(''); // Status atual
  const [descricao, setDescricao] = useState(''); // Descrição do serviço

  // Busca os dados atualizados sempre que o ID da URL mudar
  useEffect(() => {
    carregarOrdem(); // Chama a função de busca
  }, [id]);

  // Busca a ordem na API pelo ID
  const carregarOrdem = async (silencioso = false) => {
    try { // Tenta buscar
      if (!silencioso) setCarregando(true); // Só mostra carregamento se não for atualização silenciosa
      const res = await apiRequest(`/ordens/${id}`); // Chama GET /api/ordens/:id
      const dados = res.ordem || res; // Extrai os dados da ordem
      setOrdem(dados); // Salva no estado
      onAtualizarOrdem?.(dados); // Atualiza também no App.tsx

      setTipo(dados.tipo || 'Corretiva'); // Preenche o tipo
      setPrioridade(dados.prioridade || 'Média'); // Preenche a prioridade
      setResponsavel(dados.responsavel || ''); // Preenche o responsável
      setStatus(dados.status || 'Em Aberto'); // Preenche o status
      setDescricao(dados.descricao || ''); // Preenche a descrição
    } catch (err: any) { // Se der erro:
      toast.error(err.message || 'Erro ao carregar detalhes da ordem de serviço'); // Mostra notificação de erro
    } finally { // Sempre executa no final:
      setCarregando(false); // Desativa o carregamento
    }
  };

  const handleSalvarEdicao = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest(`/ordens/${id}`, {
        method: 'PUT',
        data: {
          tipo,
          prioridade,
          responsavel,
          status,
          descricao,
        },
      });
      toast.success('Ordem de serviço atualizada com sucesso!');
      setEditando(false);
      carregarOrdem(true);
    } catch (err: any) {
      toast.error(err.message || 'Erro ao atualizar ordem de serviço');
    }
  };

  const handleUpdateStatusRapido = async (novoStatus: string) => {
    try {
      await apiRequest(`/ordens/${id}`, {
        method: 'PUT',
        data: { status: novoStatus },
      });
      toast.success(`Status alterado para ${novoStatus}!`);
      carregarOrdem(true);
    } catch (err: any) {
      toast.error(err.message || 'Erro ao atualizar status');
    }
  };

  const handleExcluir = async () => {
    if (!window.confirm('Tem certeza que deseja excluir esta ordem de serviço?')) return;

    try {
      await apiRequest(`/ordens/${id}`, {
        method: 'DELETE',
      });
      toast.success('Ordem de serviço excluída com sucesso!');
      navigate('/ordens');
    } catch (err: any) {
      toast.error(err.message || 'Erro ao excluir ordem de serviço');
    }
  };

  const formatarData = (val: string | undefined) => {
    if (!val) return '—';
    if (val.includes('/')) return val;
    try {
      const d = new Date(val);
      if (isNaN(d.getTime())) return val;
      return d.toLocaleDateString('pt-BR');
    } catch {
      return val;
    }
  };

  const formatarDataHora = (val: string | undefined) => {
    if (!val) return '—';
    if (val.includes('/')) return val;
    if (/^\d{4}-\d{2}-\d{2}$/.test(val)) {
      const [ano, mes, dia] = val.split('-');
      return `${dia}/${mes}/${ano}`;
    }
    try {
      const d = new Date(val);
      if (isNaN(d.getTime())) return val;
      return d.toLocaleString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return val;
    }
  };

  if (carregando) {
    return (
      <div className="flex items-center justify-center p-16 text-sm text-slate-500">
        Carregando detalhes da Ordem de Serviço...
      </div>
    );
  }

  if (!ordem) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white p-12 text-center shadow-xs">
        <ClipboardList size={48} className="text-slate-400" />
        <h3 className="mt-3 text-lg font-bold text-slate-900">Ordem de Serviço não encontrada</h3>
        <p className="mt-1 text-sm text-slate-500">A OS solicitada não foi localizada no sistema.</p>
        <Link
          to="/ordens"
          className="mt-6 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 transition"
        >
          <ArrowLeft size={16} /> Voltar para Ordens
        </Link>
      </div>
    );
  }

  const numOS = ordem.numero || String(ordem._id || ordem.id || '0').slice(-4);
  const nomeEq = ordem.nomeEquipamento || ordem.codigoEquipamento || ordem.equipamento || 'Equipamento';

  const proximoStatusMap: Record<string, string | null> = {
    'Em Aberto': 'Em Andamento',
    'Em Andamento': 'Concluída',
    'Concluída': null,
    'Cancelada': null,
  };

  const proximo = proximoStatusMap[ordem.status];

  const getStatusBadge = (st: string) => {
    if (st === 'Concluída') return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    if (st === 'Em Aberto' || st === 'Pendente') return 'bg-amber-50 text-amber-700 border-amber-200';
    if (st === 'Em Andamento') return 'bg-sky-50 text-sky-700 border-sky-200';
    return 'bg-rose-50 text-rose-700 border-rose-200';
  };

  const getPrioridadeBadge = (prio: string) => {
    const val = String(prio || 'baixa').toLowerCase();
    if (val.includes('crit') || val.includes('urg')) return 'bg-rose-50 text-rose-700 border-rose-200';
    if (val.includes('alt')) return 'bg-amber-50 text-amber-700 border-amber-200';
    if (val.includes('med')) return 'bg-blue-50 text-blue-700 border-blue-200';
    return 'bg-slate-100 text-slate-700 border-slate-200';
  };

  return (
    <div className="space-y-6">
      {/* Topo / Breadcrumb */}
      <div className="flex flex-col gap-4 border-b border-slate-200/80 pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Link
            to="/ordens"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-blue-600 transition"
          >
            <ArrowLeft size={14} /> Voltar para Ordens
          </Link>
          <div className="mt-2 flex items-center gap-3">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900">Ordem de Serviço #{numOS}</h2>
            <span className={`inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-medium ${getStatusBadge(ordem.status)}`}>
              {ordem.status}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {proximo && (
            <button
              type="button"
              onClick={() => handleUpdateStatusRapido(proximo)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white shadow-sm hover:bg-blue-700 transition"
            >
              Avançar para: {proximo}
            </button>
          )}

          {ordem.status !== 'Cancelada' && ordem.status !== 'Concluída' && (
            <button
              type="button"
              onClick={() => handleUpdateStatusRapido('Cancelada')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition"
            >
              Cancelar OS
            </button>
          )}

          <button
            type="button"
            onClick={() => setEditando((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition"
          >
            {editando ? <X size={14} /> : <Edit3 size={14} />}
            {editando ? 'Cancelar Edição' : 'Editar OS'}
          </button>

          <button
            type="button"
            onClick={handleExcluir}
            className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100 transition"
          >
            <Trash2 size={14} /> Excluir
          </button>
        </div>
      </div>

      {/* Formulário de Edição */}
      {editando ? (
        <article className="rounded-xl border border-blue-200 bg-white p-6 shadow-sm">
          <h3 className="mb-4 text-base font-semibold text-slate-900">Editar Ordem de Serviço</h3>
          <form onSubmit={handleSalvarEdicao} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1">
              <label htmlFor="edit-tipo" className="block text-xs font-semibold uppercase tracking-wider text-slate-700">
                Tipo
              </label>
              <select
                id="edit-tipo"
                value={tipo}
                onChange={(e) => setTipo(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600"
              >
                <option>Preventiva</option>
                <option>Corretiva</option>
                <option>Preditiva</option>
                <option>Melhoria</option>
              </select>
            </div>

            <div className="space-y-1">
              <label htmlFor="edit-prio" className="block text-xs font-semibold uppercase tracking-wider text-slate-700">
                Prioridade
              </label>
              <select
                id="edit-prio"
                value={prioridade}
                onChange={(e) => setPrioridade(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600"
              >
                <option>Baixa</option>
                <option>Média</option>
                <option>Alta</option>
                <option>Urgente</option>
              </select>
            </div>

            <div className="space-y-1">
              <label htmlFor="edit-resp" className="block text-xs font-semibold uppercase tracking-wider text-slate-700">
                Responsável
              </label>
              <input
                id="edit-resp"
                type="text"
                value={responsavel}
                onChange={(e) => setResponsavel(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600"
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="edit-st" className="block text-xs font-semibold uppercase tracking-wider text-slate-700">
                Status
              </label>
              <select
                id="edit-st"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600"
              >
                <option>Em Aberto</option>
                <option>Em Andamento</option>
                <option>Concluída</option>
                <option>Cancelada</option>
              </select>
            </div>

            <div className="space-y-1 sm:col-span-2">
              <label htmlFor="edit-desc" className="block text-xs font-semibold uppercase tracking-wider text-slate-700">
                Descrição / Observações
              </label>
              <textarea
                id="edit-desc"
                rows={4}
                value={descricao}
                onChange={(e) => setDescricao(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600"
                placeholder="Detalhes do serviço..."
              />
            </div>

            <div className="flex gap-2 sm:col-span-2 pt-2">
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 transition"
              >
                <Save size={16} /> Salvar Alterações
              </button>
              <button
                type="button"
                className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition"
                onClick={() => setEditando(false)}
              >
                Cancelar
              </button>
            </div>
          </form>
        </article>
      ) : (
        <>
          {/* KPIs */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Prioridade</p>
              <p className="mt-1">
                <span className={`inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-medium ${getPrioridadeBadge(ordem.prioridade)}`}>
                  {ordem.prioridade || 'Média'}
                </span>
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Responsável</p>
              <p className="mt-1 text-sm font-semibold text-slate-800">
                {ordem.responsavel || 'Não informado'}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Data de Abertura</p>
              <p className="mt-1 text-sm font-semibold text-slate-800">
                {formatarData(ordem.dataAbertura || ordem.createdAt)}
              </p>
            </div>
          </div>

          {/* Ficha da Ordem */}
          <article className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
            <div className="border-b border-slate-100 bg-slate-50/50 px-6 py-4">
              <h3 className="text-base font-semibold text-slate-900">Ficha da Ordem de Serviço</h3>
            </div>

            <div className="grid grid-cols-1 gap-6 p-6 sm:grid-cols-2 lg:grid-cols-3">
              <div>
                <span className="block text-xs font-semibold uppercase tracking-wider text-slate-400">Equipamento</span>
                <p className="mt-1 text-sm font-medium text-slate-900">{nomeEq}</p>
              </div>

              <div>
                <span className="block text-xs font-semibold uppercase tracking-wider text-slate-400">Tipo de Manutenção</span>
                <p className="mt-1 text-sm font-medium text-slate-900">{ordem.tipo || 'Corretiva'}</p>
              </div>

              <div>
                <span className="block text-xs font-semibold uppercase tracking-wider text-slate-400">Prioridade</span>
                <p className="mt-1">
                  <span className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium ${getPrioridadeBadge(ordem.prioridade)}`}>
                    {ordem.prioridade || 'Média'}
                  </span>
                </p>
              </div>

              <div>
                <span className="block text-xs font-semibold uppercase tracking-wider text-slate-400">Status</span>
                <p className="mt-1">
                  <span className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium ${getStatusBadge(ordem.status)}`}>
                    {ordem.status}
                  </span>
                </p>
              </div>

              <div>
                <span className="block text-xs font-semibold uppercase tracking-wider text-slate-400">Responsável</span>
                <p className="mt-1 text-sm font-medium text-slate-900">{ordem.responsavel || 'Não atribuído'}</p>
              </div>

              <div>
                <span className="block text-xs font-semibold uppercase tracking-wider text-slate-400">Data de Abertura</span>
                <p className="mt-1 text-sm font-medium text-slate-900">
                  {formatarData(ordem.dataAbertura || ordem.createdAt)}
                </p>
              </div>
            </div>

            {ordem.descricao && (
              <div className="border-t border-slate-100 p-6 bg-slate-50/40">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">Descrição / Observações</h4>
                <p className="mt-2 text-sm leading-relaxed text-slate-700 whitespace-pre-line">{ordem.descricao}</p>
              </div>
            )}

            {/* Linha do Tempo (Horizontal Stepper) */}
            <div className="border-t border-slate-100 p-6 sm:p-8">
              <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <div>
                  <h4 className="text-sm font-bold uppercase tracking-wider text-slate-800">Linha do Tempo da Ordem</h4>
                  <p className="text-xs text-slate-500">Acompanhamento das etapas do ciclo de manutenção</p>
                </div>

                {ordem.status !== 'Cancelada' && (
                  <div className="flex items-center gap-2">
                    {/* Botão Voltar Etapa */}
                    {ordem.status !== 'Em Aberto' && (
                      <button
                        type="button"
                        onClick={() => handleUpdateStatusRapido(ordem.status === 'Concluída' ? 'Em Andamento' : 'Em Aberto')}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-xs hover:bg-slate-50 transition"
                      >
                        <ArrowLeft size={14} /> Etapa Anterior
                      </button>
                    )}

                    {/* Botão Avançar Etapa */}
                    {proximo && (
                      <button
                        type="button"
                        onClick={() => handleUpdateStatusRapido(proximo)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs hover:bg-slate-800 transition"
                      >
                        Avançar: {proximo} <ArrowRight size={14} />
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* Stepper Horizontal */}
              <div className="relative pt-2 pb-4">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6 md:gap-4 relative">
                  {[
                    {
                      title: 'Abertura',
                      desc: 'OS aberta',
                      time: formatarDataHora(ordem.createdAt || ordem.dataAbertura),
                    },
                    {
                      title: 'Aguardando início',
                      desc: 'Em Aberto',
                      time: formatarDataHora(ordem.createdAt || ordem.dataAbertura),
                    },
                    {
                      title: 'Em execução',
                      desc: 'Em Andamento',
                      time: formatarDataHora(ordem.dataExecucao || ordem.updatedAt),
                    },
                    {
                      title: 'Conclusão',
                      desc: 'Concluída',
                      time: formatarDataHora(ordem.dataConclusao || ordem.updatedAt),
                    },
                  ].map((step, i) => {
                    const currentIdxMap: Record<string, number> = {
                      'Em Aberto': 1,
                      'Em Andamento': 2,
                      'Concluída': 3,
                    };
                    const currentIdx = currentIdxMap[ordem.status] ?? -1;

                    const isCompleted = ordem.status !== 'Cancelada' && i < currentIdx;
                    const isActive = ordem.status !== 'Cancelada' && i === currentIdx;
                    const showTime = isCompleted || isActive;

                    return (
                      <div key={step.title} className="relative flex flex-row items-start gap-4">
                        {/* Linha conectora vertical (no mobile) */}
                        {i < 3 && (
                          <div
                            className={`md:hidden absolute left-5 top-10 -bottom-6 w-0.5 z-0 transition-colors ${
                              isCompleted ? 'bg-slate-900' : 'bg-slate-200'
                            }`}
                          />
                        )}
                        {/* Linha conectora horizontal (no desktop) */}
                        {i < 3 && (
                          <div
                            className={`hidden md:block absolute left-10 top-5 -right-4 h-0.5 z-0 transition-colors ${
                              isCompleted ? 'bg-slate-900' : 'bg-slate-200'
                            }`}
                          />
                        )}

                        {/* Círculo do Step */}
                        <div
                          className={`relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-semibold transition-all shadow-xs ${
                            isCompleted
                              ? 'bg-slate-900 text-white'
                              : isActive
                              ? 'border-2 border-slate-900 bg-white text-slate-900 ring-4 ring-slate-100'
                              : 'border-2 border-slate-200 bg-white text-slate-400'
                          }`}
                        >
                          {isCompleted ? <Check size={18} strokeWidth={2.5} /> : i + 1}
                        </div>

                        {/* Conteúdo do Step */}
                        <div className="flex-1">
                          <h5
                            className={`text-sm font-bold tracking-tight ${
                              isCompleted || isActive ? 'text-slate-900' : 'text-slate-400'
                            }`}
                          >
                            {step.title}
                          </h5>

                          <div className="mt-1">
                            <span
                              className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                                isCompleted
                                  ? 'bg-emerald-50 text-emerald-800'
                                  : isActive
                                  ? 'bg-blue-50 text-blue-700'
                                  : 'bg-slate-100 text-slate-500'
                              }`}
                            >
                              {step.desc}
                            </span>
                          </div>

                          {showTime && (
                            <p className="mt-1.5 text-[11px] text-slate-400">{step.time}</p>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {ordem.status === 'Cancelada' && (
                <div className="mt-6 rounded-xl border border-rose-200 bg-rose-50/80 p-4 text-xs text-rose-800 flex items-center justify-between">
                  <span>
                    <strong>OS Cancelada:</strong> Esta ordem de serviço foi interrompida ou cancelada sem conclusão.
                  </span>
                  <button
                    type="button"
                    onClick={() => handleUpdateStatusRapido('Em Aberto')}
                    className="ml-3 rounded-lg border border-rose-300 bg-white px-2.5 py-1 text-xs font-semibold text-rose-700 hover:bg-rose-100 transition"
                  >
                    Reabrir OS
                  </button>
                </div>
              )}
            </div>
          </article>
        </>
      )}
    </div>
  );
};

export default OrdemDetalhe;
