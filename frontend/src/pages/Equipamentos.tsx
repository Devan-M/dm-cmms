// frontend/src/pages/Equipamentos.tsx

import React, { useState, useEffect } from 'react'; // Importa o React e os hooks de estado e efeito
import { Link } from 'react-router-dom'; // Importa o Link para navegar para os detalhes
import { PlusCircle, Search, Trash2, RefreshCw, ChevronLeft, ChevronRight, X, ChevronDown, ChevronUp } from 'lucide-react'; // Importa os ícones da tela
import { apiRequest } from '../services/api'; // Importa a função para chamar a API
import { toast } from 'react-toastify'; // Importa as notificações visuais

export interface Equipamento { // Formato dos dados de um equipamento
  id?: string | number; // ID do equipamento
  _id?: string; // ID alternativo vindo do MongoDB
  nome: string; // Nome do equipamento
  codigo: string; // Código único
  setor: string; // Setor onde fica
  criticidade: string; // Nível de importância
  status: string; // Situação atual
  dataCadastro?: string; // Data de cadastro
}

interface EquipamentosProps { // Propriedades recebidas do App.tsx
  onSelecionarEquipamento?: (eq: Equipamento) => void; // Função para avisar qual equipamento foi clicado
}

// Tela de listagem, busca, criação e exclusão de equipamentos
const Equipamentos: React.FC<EquipamentosProps> = ({ onSelecionarEquipamento }) => {
  const [equipamentos, setEquipamentos] = useState<Equipamento[]>([]); // Lista de equipamentos vinda da API
  const [carregando, setCarregando] = useState<boolean>(true); // Indica se está carregando a lista

  // Filtros da tabela
  const [busca, setBusca] = useState(''); // Texto digitado na barra de busca
  const [filtroSetor, setFiltroSetor] = useState('Todos'); // Setor selecionado no filtro
  const [filtroStatus, setFiltroStatus] = useState('Todos'); // Status selecionado no filtro

  // Paginação
  const [paginaAtual, setPaginaAtual] = useState(1); // Número da página atual
  const [itensPorPagina, setItensPorPagina] = useState(5); // Quantos itens aparecem por página
  const [expandedEqId, setExpandedEqId] = useState<string | null>(null); // Qual linha está expandida no celular

  // Campos do formulário de novo equipamento
  const [showForm, setShowForm] = useState(false); // Mostra ou esconde o formulário
  const [nome, setNome] = useState(''); // Nome digitado
  const [codigo, setCodigo] = useState(''); // Código digitado
  const [setor, setSetor] = useState('Usinagem'); // Setor escolhido
  const [criticidade, setCriticidade] = useState('Média'); // Criticidade escolhida

  // Carrega os equipamentos assim que a tela abre
  useEffect(() => {
    carregarEquipamentos(); // Chama a função de busca
  }, []);

  // Busca todos os equipamentos na API
  const carregarEquipamentos = async () => {
    try { // Tenta buscar
      setCarregando(true); // Ativa o carregamento
      const res = await apiRequest('/equipamentos'); // Chama GET /api/equipamentos
      const lista = Array.isArray(res) ? res : (res.dados || res.equipamentos || []); // Extrai a lista da resposta
      setEquipamentos(lista); // Salva no estado
    } catch (err: any) { // Se der erro:
      toast.error(err.message || 'Erro ao carregar equipamentos da API'); // Mostra notificação de erro
    } finally { // Sempre executa no final:
      setCarregando(false); // Desativa o carregamento
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nome.trim() || !codigo.trim()) {
      toast.warning('Por favor, preencha o nome e o código do equipamento!');
      return;
    }

    try {
      await apiRequest('/equipamentos', {
        method: 'POST',
        data: {
          nome,
          codigo: codigo.toUpperCase(),
          setor,
          criticidade,
          status: 'Operacional',
          dataCadastro: new Date().toLocaleDateString('pt-BR'),
        },
      });
      toast.success('Equipamento cadastrado com sucesso!');
      setNome('');
      setCodigo('');
      setSetor('Usinagem');
      setCriticidade('Média');
      setShowForm(false);
      carregarEquipamentos();
    } catch (err: any) {
      toast.error(err.message || 'Erro ao criar equipamento');
    }
  };

  const handleToggleStatus = async (id: any) => {
    const item = equipamentos.find(e => (e._id === id || e.id === id));
    if (!item) return;

    const novoStatus = item.status === 'Operacional' ? 'Em Manutenção' : 'Operacional';

    try {
      await apiRequest(`/equipamentos/${id}`, {
        method: 'PUT',
        data: { ...item, status: novoStatus },
      });
      toast.success(`Status alterado para ${novoStatus}`);
      carregarEquipamentos();
    } catch (err: any) {
      toast.error(err.message || 'Erro ao atualizar status');
    }
  };

  const handleDeleteEquipamento = async (id: any) => {
    if (!window.confirm('Deseja realmente remover este ativo?')) return;

    try {
      await apiRequest(`/equipamentos/${id}`, {
        method: 'DELETE',
      });
      toast.success('Equipamento removido com sucesso!');
      carregarEquipamentos();
    } catch (err: any) {
      toast.error(err.message || 'Erro ao excluir equipamento');
    }
  };

  const filtrados = equipamentos.filter((eq) => {
    const atendeBusca =
      eq.nome.toLowerCase().includes(busca.toLowerCase()) ||
      eq.codigo.toLowerCase().includes(busca.toLowerCase());
    const atendeSetor = filtroSetor === 'Todos' || eq.setor === filtroSetor;
    const atendeStatus = filtroStatus === 'Todos' || eq.status === filtroStatus;
    return atendeBusca && atendeSetor && atendeStatus;
  });

  const getCriticidadeBadge = (crit: string) => {
    const val = String(crit || 'baixa').toLowerCase();
    if (val.includes('crit')) return 'bg-rose-50 text-rose-700 border-rose-200';
    if (val.includes('alt')) return 'bg-amber-50 text-amber-700 border-amber-200';
    if (val.includes('med')) return 'bg-blue-50 text-blue-700 border-blue-200';
    return 'bg-slate-100 text-slate-700 border-slate-200';
  };

  const getStatusBadge = (st: string) => {
    if (st === 'Operacional') return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    if (st === 'Em Manutenção') return 'bg-amber-50 text-amber-700 border-amber-200';
    return 'bg-rose-50 text-rose-700 border-rose-200';
  };

  return (
    <div className="space-y-6">
      {/* Cabeçalho */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">Equipamentos</h2>
          <p className="text-sm text-slate-500">Gerenciamento do inventário de ativos industriais</p>
        </div>
        <button
          className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 transition"
          onClick={() => setShowForm((v) => !v)}
        >
          {showForm ? <X size={16} /> : <PlusCircle size={16} />}
          {showForm ? 'Cancelar' : 'Novo Equipamento'}
        </button>
      </div>

      {/* Formulário de Cadastro */}
      {showForm && (
        <article className="rounded-xl border border-blue-100 bg-blue-50/30 p-6 shadow-xs">
          <h3 className="mb-4 text-base font-semibold text-slate-900">Cadastrar Novo Ativo</h3>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1">
              <label htmlFor="eq-nome" className="block text-xs font-semibold uppercase tracking-wider text-slate-700">
                Nome do Ativo
              </label>
              <input
                id="eq-nome"
                type="text"
                placeholder="Ex: Torno CNC Mazak"
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600"
                required
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="eq-codigo" className="block text-xs font-semibold uppercase tracking-wider text-slate-700">
                Código / Tag
              </label>
              <input
                id="eq-codigo"
                type="text"
                placeholder="Ex: TNC-001"
                value={codigo}
                onChange={(e) => setCodigo(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600"
                required
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="eq-setor" className="block text-xs font-semibold uppercase tracking-wider text-slate-700">
                Setor
              </label>
              <select
                id="eq-setor"
                value={setor}
                onChange={(e) => setSetor(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600"
              >
                <option>Usinagem</option>
                <option>Estamparia</option>
                <option>Utilidades</option>
                <option>Logística</option>
                <option>Moldagem</option>
                <option>Geral</option>
              </select>
            </div>

            <div className="space-y-1">
              <label htmlFor="eq-criticidade" className="block text-xs font-semibold uppercase tracking-wider text-slate-700">
                Criticidade
              </label>
              <select
                id="eq-criticidade"
                value={criticidade}
                onChange={(e) => setCriticidade(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600"
              >
                <option>Baixa</option>
                <option>Média</option>
                <option>Alta</option>
              </select>
            </div>

            <div className="sm:col-span-2 pt-2">
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 transition"
              >
                <PlusCircle size={16} />
                Salvar Ativo
              </button>
            </div>
          </form>
        </article>
      )}

      {/* Painel Principal com Tabela e Filtros */}
      <article className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
        {/* Barra de Filtros */}
        <div className="flex flex-col gap-3 border-b border-slate-100 bg-slate-50/50 p-4 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Pesquisar por ativo ou código..."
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
              value={filtroSetor}
              onChange={(e) => {
                setFiltroSetor(e.target.value);
                setPaginaAtual(1);
              }}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600"
            >
              <option value="Todos">Todos os setores</option>
              <option value="Usinagem">Usinagem</option>
              <option value="Soldagem">Soldagem</option>
              <option value="Pintura">Pintura</option>
              <option value="Montagem">Montagem</option>
              <option value="Utilidades">Utilidades</option>
            </select>

            <select
              value={filtroStatus}
              onChange={(e) => {
                setFiltroStatus(e.target.value);
                setPaginaAtual(1);
              }}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600"
            >
              <option value="Todos">Todos os status</option>
              <option value="Operacional">Operacional</option>
              <option value="Em Manutenção">Em Manutenção</option>
            </select>
          </div>
        </div>

        {/* Tabela de Equipamentos */}
        {carregando ? (
          <div className="p-12 text-center text-sm text-slate-500">
            Carregando equipamentos da API...
          </div>
        ) : (
          <>
            {/* Mobile Cards */}
            <div className="divide-y divide-slate-100 min-[1000px]:hidden">
              {(() => {
                const inicio = (paginaAtual - 1) * itensPorPagina;
                const paginados = filtrados.slice(inicio, inicio + itensPorPagina);

                if (paginados.length === 0) {
                  return (
                    <div className="px-6 py-8 text-center text-sm text-slate-400">
                      Nenhum equipamento encontrado.
                    </div>
                  );
                }

                return paginados.map((eq) => {
                  const itemId = String(eq._id || eq.id);
                  const isExpanded = expandedEqId === itemId;

                  return (
                    <div key={itemId} className="p-4 space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <Link
                            to={`/equipamentos/${itemId}`}
                            state={{ equipamento: eq }}
                            onClick={() => onSelecionarEquipamento?.(eq)}
                            className="font-mono text-xs font-semibold text-blue-600 hover:underline"
                          >
                            {eq.codigo}
                          </Link>
                          <Link
                            to={`/equipamentos/${itemId}`}
                            state={{ equipamento: eq }}
                            onClick={() => onSelecionarEquipamento?.(eq)}
                            className="block truncate text-sm font-medium text-slate-800 hover:text-blue-600"
                          >
                            {eq.nome}
                          </Link>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium ${getStatusBadge(eq.status)}`}>
                            {eq.status}
                          </span>
                          <button
                            type="button"
                            onClick={() => setExpandedEqId(isExpanded ? null : itemId)}
                            className="rounded-lg border border-slate-200 p-1.5 text-slate-500 hover:bg-slate-50"
                            aria-expanded={isExpanded}
                            aria-label="Mostrar detalhes do equipamento"
                          >
                            {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                          </button>
                        </div>
                      </div>

                      {isExpanded && (
                        <div className="space-y-3 rounded-lg bg-slate-50 p-3 text-xs text-slate-600">
                          <div className="grid grid-cols-2 gap-2">
                            <div>
                              <span className="block text-[10px] font-semibold uppercase text-slate-400">Setor</span>
                              <span className="font-medium text-slate-800">{eq.setor}</span>
                            </div>
                            <div>
                              <span className="block text-[10px] font-semibold uppercase text-slate-400">Criticidade</span>
                              <span className={`mt-0.5 inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium ${getCriticidadeBadge(eq.criticidade)}`}>
                                {eq.criticidade}
                              </span>
                            </div>
                            <div>
                              <span className="block text-[10px] font-semibold uppercase text-slate-400">Cadastro</span>
                              <span className="font-medium text-slate-800">{eq.dataCadastro || '—'}</span>
                            </div>
                          </div>
                          <div className="flex items-center justify-end gap-2 border-t border-slate-200/70 pt-2">
                            <button
                              type="button"
                              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
                              onClick={() => handleToggleStatus(itemId)}
                            >
                              <RefreshCw size={13} /> Status
                            </button>
                            <button
                              type="button"
                              className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 text-xs font-medium text-rose-700 hover:bg-rose-100"
                              onClick={() => handleDeleteEquipamento(itemId)}
                            >
                              <Trash2 size={13} /> Excluir
                            </button>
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
                    <th className="px-6 py-3">Código</th>
                    <th className="px-6 py-3">Ativo</th>
                    <th className="px-6 py-3">Setor</th>
                    <th className="px-6 py-3">Criticidade</th>
                    <th className="px-6 py-3">Status</th>
                    <th className="px-6 py-3">Cadastro</th>
                    <th className="px-6 py-3 text-right">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {(() => {
                    const inicio = (paginaAtual - 1) * itensPorPagina;
                    const paginados = filtrados.slice(inicio, inicio + itensPorPagina);

                    if (paginados.length === 0) {
                      return (
                        <tr>
                          <td colSpan={7} className="px-6 py-8 text-center text-sm text-slate-400">
                            Nenhum equipamento encontrado.
                          </td>
                        </tr>
                      );
                    }

                    return paginados.map((eq) => {
                      const itemId = eq._id || eq.id;
                      return (
                        <tr key={itemId} className="hover:bg-slate-50/60 transition">
                          <td className="px-6 py-3.5 font-mono text-xs font-semibold text-blue-600">
                            <Link
                              to={`/equipamentos/${itemId}`}
                              state={{ equipamento: eq }}
                              onClick={() => onSelecionarEquipamento?.(eq)}
                              className="hover:underline"
                            >
                              {eq.codigo}
                            </Link>
                          </td>
                          <td className="px-6 py-3.5 font-medium text-slate-800">
                            <Link
                              to={`/equipamentos/${itemId}`}
                              state={{ equipamento: eq }}
                              onClick={() => onSelecionarEquipamento?.(eq)}
                              className="hover:text-blue-600"
                            >
                              {eq.nome}
                            </Link>
                          </td>
                          <td className="px-6 py-3.5 text-slate-600">{eq.setor}</td>
                          <td className="px-6 py-3.5">
                            <span className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium ${getCriticidadeBadge(eq.criticidade)}`}>
                              {eq.criticidade}
                            </span>
                          </td>
                          <td className="px-6 py-3.5">
                            <span className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium ${getStatusBadge(eq.status)}`}>
                              {eq.status}
                            </span>
                          </td>
                          <td className="px-6 py-3.5 text-xs text-slate-400">
                            {eq.dataCadastro || '—'}
                          </td>
                          <td className="px-6 py-3.5 text-right">
                            <div className="flex items-center justify-end gap-1">
                              <button
                                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition"
                                title="Alternar status Operacional / Em Manutenção"
                                onClick={() => handleToggleStatus(itemId)}
                              >
                                <RefreshCw size={15} />
                              </button>
                              <button
                                className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition"
                                title="Excluir equipamento"
                                onClick={() => handleDeleteEquipamento(itemId)}
                              >
                                <Trash2 size={15} />
                              </button>
                            </div>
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
              const totalPaginas = Math.ceil(filtrados.length / itensPorPagina) || 1;
              const inicioIndex = filtrados.length === 0 ? 0 : (paginaAtual - 1) * itensPorPagina + 1;
              const fimIndex = Math.min(paginaAtual * itensPorPagina, filtrados.length);

              return (
                <div className="flex flex-col sm:flex-row items-center justify-between border-t border-slate-100 p-4 text-xs text-slate-500 gap-3">
                  <div className="flex flex-wrap items-center gap-3">
                    <span>
                      Mostrando <strong>{inicioIndex}</strong> a <strong>{fimIndex}</strong> de <strong>{filtrados.length}</strong> equipamentos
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

export default Equipamentos;
