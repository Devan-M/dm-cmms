// frontend/src/pages/EquipamentoDetalhe.tsx

import React, { useState, useEffect } from 'react'; // Importa o React e os hooks de estado e efeito
import { useParams, Link, useNavigate, useLocation } from 'react-router-dom'; // Importa ferramentas para ler o ID da URL e navegar
import { ArrowLeft, RefreshCw, Trash2, Wrench, Edit3, Save, X, AlertTriangle } from 'lucide-react'; // Importa os ícones da tela
import { apiRequest } from '../services/api'; // Importa a função para chamar a API
import { toast } from 'react-toastify'; // Importa as notificações visuais

interface EquipamentoDetalheProps { // Propriedades recebidas do App.tsx
  equipamentoSelecionado?: any; // Equipamento passado pela lista
  onAtualizarEquipamento?: (eq: any) => void; // Função para atualizar o equipamento selecionado
}

// Tela de detalhes, edição e exclusão de um equipamento específico
const EquipamentoDetalhe: React.FC<EquipamentoDetalheProps> = ({
  equipamentoSelecionado,
  onAtualizarEquipamento,
}) => {
  const { id } = useParams<{ id: string }>(); // Pega o ID do equipamento da URL
  const navigate = useNavigate(); // Hook para voltar ou trocar de página
  const location = useLocation(); // Hook para ler dados enviados na navegação
  const stateEquipamento = (location.state as { equipamento?: any })?.equipamento || equipamentoSelecionado; // Usa o equipamento já carregado, se houver

  const [equipamento, setEquipamento] = useState<any>(stateEquipamento || null); // Dados do equipamento exibido
  const [carregando, setCarregando] = useState<boolean>(!stateEquipamento); // Indica se ainda está carregando

  // Campos usados quando o usuário clica em Editar
  const [editando, setEditando] = useState<boolean>(false); // Controla se o modo de edição está aberto
  const [nome, setNome] = useState(''); // Nome editado
  const [codigo, setCodigo] = useState(''); // Código editado
  const [setor, setSetor] = useState('Usinagem'); // Setor editado
  const [criticidade, setCriticidade] = useState('Média'); // Criticidade editada
  const [status, setStatus] = useState('Operacional'); // Status editado

  // Busca os dados atualizados sempre que o ID da URL mudar
  useEffect(() => {
    carregarEquipamento(); // Chama a função de busca
  }, [id]);

  // Busca o equipamento na API pelo ID
  const carregarEquipamento = async () => {
    try { // Tenta buscar
      setCarregando(true); // Ativa o carregamento
      const res = await apiRequest(`/equipamentos/${id}`); // Chama GET /api/equipamentos/:id
      const dados = res.equipamento || res.dados || res; // Extrai os dados do equipamento
      setEquipamento(dados); // Salva no estado
      onAtualizarEquipamento?.(dados); // Atualiza também no App.tsx

      setNome(dados.nome || ''); // Preenche o campo nome
      setCodigo(dados.codigo || ''); // Preenche o campo código
      setSetor(dados.setor || 'Usinagem'); // Preenche o campo setor
      setCriticidade(dados.criticidade || 'Média'); // Preenche o campo criticidade
      setStatus(dados.status || 'Operacional'); // Preenche o campo status
    } catch (err: any) { // Se der erro:
      toast.error(err.message || 'Erro ao carregar detalhes do equipamento'); // Mostra notificação de erro
    } finally { // Sempre executa no final:
      setCarregando(false); // Desativa o carregamento
    }
  };

  const handleToggleStatus = async () => {
    if (!equipamento) return;
    const novoStatus = equipamento.status === 'Operacional' ? 'Em Manutenção' : 'Operacional';

    try {
      await apiRequest(`/equipamentos/${id}`, {
        method: 'PUT',
        data: { ...equipamento, status: novoStatus },
      });
      toast.success(`Status alterado para ${novoStatus}!`);
      carregarEquipamento();
    } catch (err: any) {
      toast.error(err.message || 'Erro ao alternar status');
    }
  };

  const handleSalvarEdicao = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest(`/equipamentos/${id}`, {
        method: 'PUT',
        data: {
          nome,
          codigo: codigo.toUpperCase(),
          setor,
          criticidade,
          status,
        },
      });
      toast.success('Equipamento atualizado com sucesso!');
      setEditando(false);
      carregarEquipamento();
    } catch (err: any) {
      toast.error(err.message || 'Erro ao atualizar equipamento');
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Deseja realmente remover este ativo do sistema?')) return;

    try {
      await apiRequest(`/equipamentos/${id}`, {
        method: 'DELETE',
      });
      toast.success('Equipamento excluído com sucesso!');
      navigate('/equipamentos');
    } catch (err: any) {
      toast.error(err.message || 'Erro ao remover equipamento');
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
        Carregando informações do equipamento...
      </div>
    );
  }

  if (!equipamento) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white p-12 text-center shadow-xs">
        <Wrench size={48} className="text-slate-400" />
        <h3 className="mt-3 text-lg font-bold text-slate-900">Equipamento não encontrado</h3>
        <p className="mt-1 text-sm text-slate-500">O ativo com ID <strong>{id}</strong> não existe ou foi removido.</p>
        <Link
          to="/equipamentos"
          className="mt-6 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 transition"
        >
          <ArrowLeft size={16} />
          Voltar para Equipamentos
        </Link>
      </div>
    );
  }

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
      {/* Topo / Breadcrumb */}
      <div className="flex flex-col gap-4 border-b border-slate-200/80 pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Link
            to="/equipamentos"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-blue-600 transition"
          >
            <ArrowLeft size={14} /> Voltar para Equipamentos
          </Link>
          <div className="mt-2 flex items-center gap-3">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900">{equipamento.nome}</h2>
            <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-xs font-bold text-slate-700">
              {equipamento.codigo}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleToggleStatus}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 shadow-xs hover:bg-slate-50 transition"
          >
            <RefreshCw size={14} /> Alternar Status
          </button>
          <button
            type="button"
            onClick={() => setEditando((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 shadow-xs hover:bg-slate-50 transition"
          >
            {editando ? <X size={14} /> : <Edit3 size={14} />}
            {editando ? 'Cancelar Edição' : 'Editar Ativo'}
          </button>
          <button
            type="button"
            onClick={handleDelete}
            className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100 transition"
          >
            <Trash2 size={14} /> Excluir
          </button>
        </div>
      </div>

      {/* Formulário de Edição se ativo */}
      {editando ? (
        <article className="rounded-xl border border-blue-200 bg-white p-6 shadow-sm">
          <h3 className="mb-4 text-base font-semibold text-slate-900">Editar Equipamento</h3>
          <form onSubmit={handleSalvarEdicao} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1">
              <label htmlFor="ed-nome" className="block text-xs font-semibold uppercase tracking-wider text-slate-700">
                Nome do Ativo
              </label>
              <input
                id="ed-nome"
                type="text"
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600"
                required
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="ed-codigo" className="block text-xs font-semibold uppercase tracking-wider text-slate-700">
                Código / TAG
              </label>
              <input
                id="ed-codigo"
                type="text"
                value={codigo}
                onChange={(e) => setCodigo(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600"
                required
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="ed-setor" className="block text-xs font-semibold uppercase tracking-wider text-slate-700">
                Setor
              </label>
              <select
                id="ed-setor"
                value={setor}
                onChange={(e) => setSetor(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600"
              >
                <option>Usinagem</option>
                <option>Soldagem</option>
                <option>Pintura</option>
                <option>Montagem</option>
                <option>Utilidades</option>
                <option>Estamparia</option>
                <option>Logística</option>
              </select>
            </div>

            <div className="space-y-1">
              <label htmlFor="ed-criticidade" className="block text-xs font-semibold uppercase tracking-wider text-slate-700">
                Criticidade
              </label>
              <select
                id="ed-criticidade"
                value={criticidade}
                onChange={(e) => setCriticidade(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600"
              >
                <option>Baixa</option>
                <option>Média</option>
                <option>Alta</option>
                <option>Crítica</option>
              </select>
            </div>

            <div className="space-y-1 sm:col-span-2">
              <label htmlFor="ed-status" className="block text-xs font-semibold uppercase tracking-wider text-slate-700">
                Status
              </label>
              <select
                id="ed-status"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600"
              >
                <option>Operacional</option>
                <option>Em Manutenção</option>
                <option>Inativo</option>
              </select>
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
          {/* KPIs do Ativo */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Criticidade</p>
              <p className="mt-1">
                <span className={`inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-medium ${getCriticidadeBadge(equipamento.criticidade)}`}>
                  {equipamento.criticidade}
                </span>
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Status Atual</p>
              <p className="mt-1">
                <span className={`inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-medium ${getStatusBadge(equipamento.status)}`}>
                  {equipamento.status}
                </span>
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Data de Cadastro</p>
              <p className="mt-1 text-sm font-semibold text-slate-800">
                {formatarData(equipamento.dataCadastro || equipamento.createdAt)}
              </p>
            </div>
          </div>

          {/* Ficha Técnica */}
          <article className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
            <div className="border-b border-slate-100 bg-slate-50/50 px-6 py-4">
              <h3 className="text-base font-semibold text-slate-900">Ficha Técnica do Ativo</h3>
            </div>

            <div className="grid grid-cols-1 gap-6 p-6 sm:grid-cols-2 lg:grid-cols-3">
              <div>
                <span className="block text-xs font-semibold uppercase tracking-wider text-slate-400">Nome do Ativo</span>
                <p className="mt-1 text-sm font-medium text-slate-900">{equipamento.nome}</p>
              </div>

              <div>
                <span className="block text-xs font-semibold uppercase tracking-wider text-slate-400">Código / TAG</span>
                <p className="mt-1 text-sm font-mono font-medium text-blue-600">{equipamento.codigo}</p>
              </div>

              <div>
                <span className="block text-xs font-semibold uppercase tracking-wider text-slate-400">Setor de Alocação</span>
                <p className="mt-1 text-sm font-medium text-slate-900">{equipamento.setor}</p>
              </div>

              <div>
                <span className="block text-xs font-semibold uppercase tracking-wider text-slate-400">Nível de Criticidade</span>
                <p className="mt-1">
                  <span className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium ${getCriticidadeBadge(equipamento.criticidade)}`}>
                    {equipamento.criticidade}
                  </span>
                </p>
              </div>

              <div>
                <span className="block text-xs font-semibold uppercase tracking-wider text-slate-400">Status Operacional</span>
                <p className="mt-1">
                  <span className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium ${getStatusBadge(equipamento.status)}`}>
                    {equipamento.status}
                  </span>
                </p>
              </div>

              <div>
                <span className="block text-xs font-semibold uppercase tracking-wider text-slate-400">Data de Cadastro</span>
                <p className="mt-1 text-sm font-medium text-slate-900">
                  {formatarData(equipamento.dataCadastro || equipamento.createdAt)}
                </p>
              </div>
            </div>

            <div className="m-6 flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50/60 p-4 text-xs text-amber-900">
              <AlertTriangle size={18} className="shrink-0 text-amber-600" />
              <span>
                <strong>Atenção:</strong> Mantenha as informações deste ativo atualizadas para garantir a rastreabilidade das manutenções e inspeções periódicas.
              </span>
            </div>
          </article>
        </>
      )}
    </div>
  );
};

export default EquipamentoDetalhe;
