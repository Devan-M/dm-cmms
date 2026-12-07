// frontend/src/pages/Ordens.tsx

import React, { useState, useEffect } from 'react'; // Importa o React e os hooks de estado e efeito
import { Link } from 'react-router-dom'; // Importa o Link para navegar para os detalhes da OS
import { PlusCircle, Search, ChevronLeft, ChevronRight, X, ChevronDown, ChevronUp } from 'lucide-react'; // Importa os ícones da tela
import { apiRequest } from '../services/api'; // Importa a função para chamar a API
import { toast } from 'react-toastify'; // Importa as notificações visuais

interface OrdensProps { // Propriedades recebidas do App.tsx
  onSelecionarOrdem?: (os: any) => void; // Função para avisar qual ordem foi clicada
}

// Tela de listagem, filtros e abertura de Ordens de Serviço
const Ordens: React.FC<OrdensProps> = ({ onSelecionarOrdem }) => {
  const [ordens, setOrdens] = useState<any[]>([]); // Lista de ordens vinda da API
  const [equipamentos, setEquipamentos] = useState<any[]>([]); // Lista de equipamentos para escolher ao abrir uma OS
  const [carregando, setCarregando] = useState<boolean>(true); // Indica se está carregando

  // Filtros da tabela
  const [busca, setBusca] = useState(''); // Texto digitado na busca
  const [filtroStatus, setFiltroStatus] = useState('Todos'); // Status selecionado no filtro
  const [filtroTipo, setFiltroTipo] = useState('Todos'); // Tipo selecionado no filtro

  // Paginação
  const [paginaAtual, setPaginaAtual] = useState(1); // Página atual
  const [itensPorPagina, setItensPorPagina] = useState(5); // Quantidade de itens por página
  const [expandedOsId, setExpandedOsId] = useState<string | null>(null); // Qual linha está expandida no celular

  // Campos do formulário de nova ordem
  const [showForm, setShowForm] = useState(false); // Mostra ou esconde o formulário
  const [codigoEquipamento, setCodigoEquipamento] = useState(''); // Equipamento escolhido
  const [tipo, setTipo] = useState('Preventiva'); // Tipo de manutenção
  const [prioridade, setPrioridade] = useState('Média'); // Prioridade
  const [responsavel, setResponsavel] = useState(''); // Técnico responsável
  const [descricao, setDescricao] = useState(''); // Descrição do serviço

  // Carrega ordens e equipamentos assim que a tela abre
  useEffect(() => {
    carregarDados(); // Chama a função de busca
  }, []);

  // Busca ordens e equipamentos na API ao mesmo tempo
  const carregarDados = async () => {
    try { // Tenta buscar os dados
      setCarregando(true); // Ativa o carregamento
      const [resOrdens, resEquip] = await Promise.allSettled([ // Faz as duas chamadas em paralelo
        apiRequest('/ordens'), // Busca ordens
        apiRequest('/equipamentos'), // Busca equipamentos
      ]);

      if (resOrdens.status === 'fulfilled') { // Se a busca de ordens deu certo:
        const val = resOrdens.value; // Pega o resultado
        setOrdens(Array.isArray(val) ? val : (val.dados || val.ordens || [])); // Salva as ordens no estado
      }

      if (resEquip.status === 'fulfilled') { // Se a busca de equipamentos deu certo:
        const val = resEquip.value; // Pega o resultado
        setEquipamentos(Array.isArray(val) ? val : (val.dados || val.equipamentos || [])); // Salva os equipamentos no estado
      }
    } catch (err) { // Se der erro:
      console.error('Erro ao carregar ordens:', err); // Mostra no console
    } finally { // Sempre executa no final:
      setCarregando(false); // Desativa o carregamento
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!codigoEquipamento || !descricao.trim()) {
      toast.warning('Selecione um equipamento e informe a descrição!');
      return;
    }

    try {
      await apiRequest('/ordens', {
        method: 'POST',
        data: {
          codigoEquipamento,
          tipo,
          prioridade,
          responsavel: responsavel.trim() || 'Técnico Responsável',
          descricao,
        },
      });

      toast.success('Ordem de Serviço criada com sucesso!');
      setCodigoEquipamento('');
      setTipo('Preventiva');
      setPrioridade('Média');
      setResponsavel('');
      setDescricao('');
      setShowForm(false);
      carregarDados();
    } catch (err: any) {
      toast.error(err.message || 'Erro ao criar ordem de serviço');
    }
  };

  const getNomeEquipamento = (os: any) => {
    if (os.nomeEquipamento) return os.nomeEquipamento;
    const eq = equipamentos.find(e => e._id === os.equipamento || e.codigo === os.codigoEquipamento);
    if (eq) return `${eq.codigo} — ${eq.nome}`;
    if (os.codigoEquipamento) return os.codigoEquipamento;
    return 'Equipamento';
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

  const filtradas = ordens.filter((os) => {
    const nomeEq = getNomeEquipamento(os).toLowerCase();
    const resp = (os.responsavel || '').toLowerCase();
    const termo = busca.toLowerCase();

    const atendeBusca = nomeEq.includes(termo) || resp.includes(termo);
    const atendeStatus = filtroStatus === 'Todos' || os.status === filtroStatus;
    const atendeTipo = filtroTipo === 'Todos' || os.tipo === filtroTipo;
    return atendeBusca && atendeStatus && atendeTipo;
  });

  const getStatusBadge = (status: string) => {
    if (status === 'Concluída') return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    if (status === 'Em Aberto' || status === 'Pendente') return 'bg-amber-50 text-amber-700 border-amber-200';
    if (status === 'Em Andamento') return 'bg-sky-50 text-sky-700 border-sky-200';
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
      {/* Topo */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">Ordens de Serviço</h2>
          <p className="text-sm text-slate-500">Gestão e acompanhamento de ordens de manutenção</p>
        </div>
        <button
          className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 transition"
          onClick={() => setShowForm((v) => !v)}
        >
          {showForm ? <X size={16} /> : <PlusCircle size={16} />}
          {showForm ? 'Cancelar' : 'Nova OS'}
        </button>
      </div>

      {/* Formulário Nova OS */}
      {showForm && (
        <article className="rounded-xl border border-blue-100 bg-blue-50/30 p-6 shadow-xs">
          <h3 className="mb-4 text-base font-semibold text-slate-900">Abrir Nova Ordem de Serviço</h3>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1">
              <label htmlFor="os-equip" className="block text-xs font-semibold uppercase tracking-wider text-slate-700">
                Equipamento *
              </label>
              <select
                id="os-equip"
                value={codigoEquipamento}
                onChange={(e) => setCodigoEquipamento(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600"
                required
              >
                <option value="">Selecione um equipamento...</option>
                {equipamentos.map((eq) => (
                  <option key={eq.id || eq._id} value={eq.codigo}>
                    {eq.codigo} — {eq.nome} ({eq.setor})
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label htmlFor="os-tipo" className="block text-xs font-semibold uppercase tracking-wider text-slate-700">
                Tipo de Manutenção
              </label>
              <select
                id="os-tipo"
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
              <label htmlFor="os-prioridade" className="block text-xs font-semibold uppercase tracking-wider text-slate-700">
                Prioridade
              </label>
              <select
                id="os-prioridade"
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
              <label htmlFor="os-resp" className="block text-xs font-semibold uppercase tracking-wider text-slate-700">
                Responsável / Técnico
              </label>
              <input
                id="os-resp"
                type="text"
                placeholder="Ex: João Técnico"
                value={responsavel}
                onChange={(e) => setResponsavel(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600"
              />
            </div>

            <div className="space-y-1 sm:col-span-2">
              <label htmlFor="os-desc" className="block text-xs font-semibold uppercase tracking-wider text-slate-700">
                Descrição do Problema / Serviço *
              </label>
              <textarea
                id="os-desc"
                rows={3}
                placeholder="Descreva detalhadamente o serviço ou anomalia constatada..."
                value={descricao}
                onChange={(e) => setDescricao(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600"
                required
              />
            </div>

            <div className="sm:col-span-2 pt-2">
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 transition"
              >
                <PlusCircle size={16} /> Criar Ordem de Serviço
              </button>
            </div>
          </form>
        </article>
      )}

      {/* Painel Tabela de OS */}
      <article className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
        {/* Barra de Filtros */}
        <div className="flex flex-col gap-3 border-b border-slate-100 bg-slate-50/50 p-4 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Pesquisar por equipamento ou responsável..."
              value={busca}
              onChange={(e) => {
                setBusca(e.target.value);
                setPaginaAtual(1);
              }}
              className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600"
            />
          </div>

          <div className="flex gap-2">
            <select
              value={filtroStatus}
              onChange={(e) => {
                setFiltroStatus(e.target.value);
                setPaginaAtual(1);
              }}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600"
            >
              <option value="Todos">Todos os status</option>
              <option value="Em Aberto">Em Aberto</option>
              <option value="Em Andamento">Em Andamento</option>
              <option value="Concluída">Concluída</option>
              <option value="Cancelada">Cancelada</option>
            </select>

            <select
              value={filtroTipo}
              onChange={(e) => {
                setFiltroTipo(e.target.value);
                setPaginaAtual(1);
              }}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600"
            >
              <option value="Todos">Todos os tipos</option>
              <option value="Preventiva">Preventiva</option>
              <option value="Corretiva">Corretiva</option>
              <option value="Preditiva">Preditiva</option>
              <option value="Melhoria">Melhoria</option>
            </select>
          </div>
        </div>

        {/* Tabela */}
        {carregando ? (
          <div className="p-12 text-center text-sm text-slate-500">
            Carregando ordens de serviço...
          </div>
        ) : (
          <>
            {/* Mobile Cards */}
            <div className="divide-y divide-slate-100 min-[1000px]:hidden">
              {(() => {
                const inicio = (paginaAtual - 1) * itensPorPagina;
                const paginadas = filtradas.slice(inicio, inicio + itensPorPagina);

                if (paginadas.length === 0) {
                  return (
                    <div className="px-6 py-8 text-center text-sm text-slate-400">
                      Nenhuma ordem de serviço encontrada.
                    </div>
                  );
                }

                return paginadas.map((os) => {
                  const osId = String(os._id || os.id);
                  const numOS = os.numero || osId.slice(-4);
                  const isExpanded = expandedOsId === osId;

                  return (
                    <div key={osId} className="p-4 space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <Link
                            to={`/ordens/${osId}`}
                            onClick={() => onSelecionarOrdem?.(os)}
                            className="text-sm font-semibold text-blue-600 hover:underline"
                          >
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
                            aria-label="Mostrar detalhes da ordem"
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
                            <span className={`mt-0.5 inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium ${getPrioridadeBadge(os.prioridade)}`}>
                              {os.prioridade || 'Média'}
                            </span>
                          </div>
                          <div>
                            <span className="block text-[10px] font-semibold uppercase text-slate-400">Responsável</span>
                            <span className="font-medium text-slate-800">{os.responsavel || 'Não atribuído'}</span>
                          </div>
                          <div>
                            <span className="block text-[10px] font-semibold uppercase text-slate-400">Abertura</span>
                            <span className="font-medium text-slate-800">{formatarData(os.dataAbertura || os.createdAt)}</span>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                });
              })()}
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
                    <th className="px-6 py-3">Responsável</th>
                    <th className="px-6 py-3">Abertura</th>
                    <th className="px-6 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {(() => {
                    const inicio = (paginaAtual - 1) * itensPorPagina;
                    const paginadas = filtradas.slice(inicio, inicio + itensPorPagina);

                    if (paginadas.length === 0) {
                      return (
                        <tr>
                          <td colSpan={7} className="px-6 py-8 text-center text-sm text-slate-400">
                            Nenhuma ordem de serviço encontrada.
                          </td>
                        </tr>
                      );
                    }

                    return paginadas.map((os) => {
                      const osId = os._id || os.id;
                      const numOS = os.numero || String(osId || '0').slice(-4);

                      return (
                        <tr key={osId} className="hover:bg-slate-50/60 transition">
                          <td className="px-6 py-3.5 font-medium text-blue-600">
                            <Link
                              to={`/ordens/${osId}`}
                              onClick={() => onSelecionarOrdem?.(os)}
                              className="hover:underline"
                            >
                              #{numOS}
                            </Link>
                          </td>
                          <td className="px-6 py-3.5 font-medium text-slate-800">
                            {getNomeEquipamento(os)}
                          </td>
                          <td className="px-6 py-3.5 text-slate-600">{os.tipo || 'Corretiva'}</td>
                          <td className="px-6 py-3.5">
                            <span className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium ${getPrioridadeBadge(os.prioridade)}`}>
                              {os.prioridade || 'Média'}
                            </span>
                          </td>
                          <td className="px-6 py-3.5 text-slate-600">{os.responsavel || 'Não atribuído'}</td>
                          <td className="px-6 py-3.5 text-xs text-slate-400">
                            {formatarData(os.dataAbertura || os.createdAt)}
                          </td>
                          <td className="px-6 py-3.5">
                            <span className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium ${getStatusBadge(os.status)}`}>
                              {os.status}
                            </span>
                          </td>
                        </tr>
                      );
                    });
                  })()}
                </tbody>
              </table>
            </div>

            {/* Paginação */}
            {(() => {
              const totalPaginas = Math.ceil(filtradas.length / itensPorPagina) || 1;
              const inicioIndex = filtradas.length === 0 ? 0 : (paginaAtual - 1) * itensPorPagina + 1;
              const fimIndex = Math.min(paginaAtual * itensPorPagina, filtradas.length);

              return (
                <div className="flex flex-col sm:flex-row items-center justify-between border-t border-slate-100 p-4 text-xs text-slate-500 gap-3">
                  <div className="flex flex-wrap items-center gap-3">
                    <span>
                      Mostrando <strong>{inicioIndex}</strong> a <strong>{fimIndex}</strong> de <strong>{filtradas.length}</strong> ordens
                    </span>
                    <label className="inline-flex items-center gap-1.5">
                      <span>Exibir:</span>
                      <select
                        value={itensPorPagina}
                        onChange={(e) => {
                          setItensPorPagina(Number(e.target.value));
                          setPaginaAtual(1);
                        }}
                        className="rounded-md border border-slate-300 bg-white px-2 py-1 text-xs text-slate-700 focus:border-blue-600 focus:outline-none"
                      >
                        <option value={5}>5</option>
                        <option value={10}>10</option>
                        <option value={20}>20</option>
                        <option value={50}>50</option>
                      </select>
                    </label>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setPaginaAtual((p) => Math.max(p - 1, 1))}
                      disabled={paginaAtual === 1}
                      className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-300 bg-white text-slate-600 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-50 transition"
                      title="Página anterior"
                    >
                      <ChevronLeft size={16} />
                    </button>

                    <span className="px-2 font-medium text-slate-700">
                      {paginaAtual} de {totalPaginas}
                    </span>

                    <button
                      type="button"
                      onClick={() => setPaginaAtual((p) => Math.min(p + 1, totalPaginas))}
                      disabled={paginaAtual >= totalPaginas}
                      className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-300 bg-white text-slate-600 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-50 transition"
                      title="Próxima página"
                    >
                      <ChevronRight size={16} />
                    </button>
                  </div>
                </div>
              );
            })()}
          </>
        )}
      </article>
    </div>
  );
};

export default Ordens;
