// frontend/src/pages/OrdemDetalhe.tsx

import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ClipboardList, Edit3, Save, X, Trash2 } from 'lucide-react';
import { apiRequest } from '../services/api';
import { toast } from 'react-toastify';

const OrdemDetalhe: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [ordem, setOrdem] = useState<any>(null);
  const [carregando, setCarregando] = useState<boolean>(true);

  // Estados de edição
  const [editando, setEditando] = useState<boolean>(false);
  const [tipo, setTipo] = useState('');
  const [prioridade, setPrioridade] = useState('');
  const [responsavel, setResponsavel] = useState('');
  const [status, setStatus] = useState('');
  const [descricao, setDescricao] = useState('');

  useEffect(() => {
    carregarOrdem();
  }, [id]);

  const carregarOrdem = async () => {
    try {
      setCarregando(true);
      const res = await apiRequest(`/ordens/${id}`);
      const dados = res.ordem || res;
      setOrdem(dados);

      setTipo(dados.tipo || 'Corretiva');
      setPrioridade(dados.prioridade || 'Média');
      setResponsavel(dados.responsavel || '');
      setStatus(dados.status || 'Em Aberto');
      setDescricao(dados.descricao || '');
    } catch (err: any) {
      toast.error(err.message || 'Erro ao carregar detalhes da ordem de serviço');
    } finally {
      setCarregando(false);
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
      carregarOrdem();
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
      carregarOrdem();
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

            {/* Linha do Tempo */}
            <div className="border-t border-slate-100 p-6">
              <h4 className="mb-4 text-xs font-semibold uppercase tracking-wider text-slate-500">Linha do Tempo</h4>
              <div className="flex items-center justify-between sm:justify-start sm:gap-12">
                {['Em Aberto', 'Em Andamento', 'Concluída'].map((step, i) => {
                  const stepIndex = ['Em Aberto', 'Em Andamento', 'Concluída'].indexOf(ordem.status);
                  const isPastOrCurrent = i <= stepIndex && ordem.status !== 'Cancelada';
                  const isCurrent = step === ordem.status;

                  return (
                    <div key={step} className="flex items-center gap-3">
                      <div
                        className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold transition ${
                          isCurrent
                            ? 'bg-blue-600 text-white ring-4 ring-blue-100'
                            : isPastOrCurrent
                            ? 'bg-emerald-600 text-white'
                            : 'bg-slate-200 text-slate-500'
                        }`}
                      >
                        {i + 1}
                      </div>
                      <span className={`text-xs font-medium ${isCurrent ? 'text-blue-600 font-bold' : isPastOrCurrent ? 'text-slate-800' : 'text-slate-400'}`}>
                        {step}
                      </span>
                    </div>
                  );
                })}
              </div>

              {ordem.status === 'Cancelada' && (
                <div className="mt-4 rounded-lg border border-rose-200 bg-rose-50/70 p-3 text-xs text-rose-800">
                  <strong>OS Cancelada:</strong> Esta ordem de serviço foi interrompida ou cancelada sem conclusão.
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
