import React, { useEffect, useState } from 'react'; // Importa o React e os hooks de estado e efeito
import { PlusCircle, RefreshCw, Save, Trash2, ChevronDown, ChevronUp, ChevronLeft, ChevronRight, Pencil, X } from 'lucide-react'; // Importa os ícones da tela
import { apiRequest } from '../services/api'; // Importa a função para chamar a API
import { useAuth } from '../contexts/AuthContext'; // Importa os dados do usuário logado

// Tela de Minha Conta e Gestão de Usuários (para administradores)
function Usuarios() {
  const { user: userContext, updateUser } = useAuth(); // Pega o usuário logado e a função para atualizar o contexto
  const [usuario, setUsuario] = useState(null); // Dados completos do usuário logado
  const [usuarios, setUsuarios] = useState([]); // Lista de todos os usuários (apenas admin vê)
  const [mensagem, setMensagem] = useState(''); // Mensagem de sucesso na tela
  const [erro, setErro] = useState(''); // Mensagem de erro na tela
  const [carregando, setCarregando] = useState(true); // Indica se está carregando os dados
  const [salvando, setSalvando] = useState(false); // Indica se está salvando alguma alteração
  const [perfil, setPerfil] = useState({ nome: '', email: '', dataNascimento: '' }); // Campos do próprio perfil
  const [senhas, setSenhas] = useState({ senhaAtual: '', novaSenha: '' }); // Campos de troca de senha
  const [novaConta, setNovaConta] = useState({ // Campos para cadastrar um novo usuário
    nome: '', // Nome
    email: '', // E-mail
    dataNascimento: '', // Data de nascimento
    senha: '', // Senha inicial
    perfil: 'tecnico', // Perfil inicial
  });
  const [expandirCadastro, setExpandirCadastro] = useState(false); // Abre/fecha o card de novo usuário
  const [expandirDados, setExpandirDados] = useState(false); // Abre/fecha o card de dados pessoais

  // Paginação e edição
  const [paginaAtual, setPaginaAtual] = useState(1); // Página atual da tabela
  const [itensPorPagina, setItensPorPagina] = useState(5); // Quantos usuários aparecem por página
  const [expandedUserId, setExpandedUserId] = useState(null); // Qual linha está expandida no celular
  const [usuarioEditando, setUsuarioEditando] = useState(null); // Usuário selecionado no modal de edição

  const ehAdmin = usuario?.perfil === 'admin' || userContext?.perfil === 'admin'; // Verifica se quem está logado é admin

  // Converte a data para o formato YYYY-MM-DD aceito pelo campo <input type="date">
  const formatarDataInput = (dataRaw) => {
    if (!dataRaw) return ''; // Se não tiver data, retorna vazio
    try { // Tenta converter
      const d = new Date(dataRaw); // Cria um objeto Date
      if (isNaN(d.getTime())) return dataRaw; // Se não for data válida, devolve o texto original
      return d.toISOString().slice(0, 10); // Pega só os 10 primeiros caracteres (AAAA-MM-DD)
    } catch { // Se der erro:
      return dataRaw; // Devolve o texto original
    }
  };

  // Busca os dados do usuário logado e, se for admin, busca a lista de usuários
  const carregarDados = async () => {
    try { // Tenta buscar na API
      setErro(''); // Limpa erros anteriores
      const resultado = await apiRequest('/usuarios/me'); // Busca o próprio perfil
      const usr = resultado.usuario || resultado; // Extrai o objeto do usuário
      setUsuario(usr); // Salva no estado
      setPerfil({ // Preenche o formulário de dados pessoais
        nome: usr.nome || '', // Nome
        email: usr.email || '', // E-mail
        dataNascimento: formatarDataInput(usr.dataNascimento), // Data formatada
      });

      if (usr.perfil === 'admin') { // Se for administrador:
        const lista = await apiRequest('/usuarios'); // Busca todos os usuários
        setUsuarios(lista.usuarios || lista || []); // Salva a lista no estado
      }
    } catch (error) { // Se der erro ao carregar:
      setErro(error.message || 'Erro ao carregar dados do usuário'); // Mostra o erro na tela
      if (userContext) { // Se houver dados no contexto, usa como reserva
        setUsuario(userContext); // Salva usuário do contexto
        setPerfil({ // Preenche o formulário básico
          nome: userContext.nome || '', // Nome
          email: userContext.email || '', // E-mail
          dataNascimento: '', // Data vazia
        });
      }
    } finally { // Sempre executa no final:
      setCarregando(false); // Desativa o carregamento
    }
  };

  // Carrega os dados assim que a tela abre
  useEffect(() => {
    carregarDados(); // Chama a função de busca
  }, []);

  const salvarConta = async (event) => {
    event.preventDefault();
    setMensagem('');
    setErro('');
    setSalvando(true);
    try {
      const body = { ...perfil };
      if (senhas.novaSenha) {
        body.senhaAtual = senhas.senhaAtual;
        body.novaSenha = senhas.novaSenha;
      }
      const resultado = await apiRequest('/usuarios/me', {
        method: 'PUT',
        data: body,
      });

      setMensagem('Dados atualizados com sucesso.');
      const usuarioAtualizado = resultado.usuario || { ...usuario, ...perfil };
      setUsuario(usuarioAtualizado);
      updateUser(usuarioAtualizado);
      setSenhas({ senhaAtual: '', novaSenha: '' });
    } catch (error) {
      setErro(error.message);
    } finally {
      setSalvando(false);
    }
  };

  const abrirEdicaoUsuario = (u) => {
    setErro('');
    setMensagem('');
    setUsuarioEditando({
      id: u.id || u._id,
      nome: u.nome || '',
      email: u.email || '',
      dataNascimento: formatarDataInput(u.dataNascimento),
      perfil: u.perfil || 'tecnico',
    });
  };

  const salvarEdicaoUsuario = async (event) => {
    event.preventDefault();
    if (!usuarioEditando) return;
    setMensagem('');
    setErro('');
    setSalvando(true);
    try {
      await apiRequest(`/usuarios/${usuarioEditando.id}`, {
        method: 'PUT',
        data: {
          nome: usuarioEditando.nome,
          email: usuarioEditando.email,
          dataNascimento: usuarioEditando.dataNascimento,
          perfil: usuarioEditando.perfil,
        },
      });
      setMensagem('Usuário atualizado com sucesso.');
      setUsuarioEditando(null);
      await carregarDados();
    } catch (error) {
      setErro(error.message);
    } finally {
      setSalvando(false);
    }
  };

  const cadastrarUsuario = async (event) => {
    event.preventDefault();
    setMensagem('');
    setErro('');
    setSalvando(true);
    try {
      await apiRequest('/usuarios/admin', {
        method: 'POST',
        data: novaConta,
      });

      setMensagem('Usuário cadastrado com sucesso.');
      setNovaConta({
        nome: '',
        email: '',
        dataNascimento: '',
        senha: '',
        perfil: 'tecnico',
      });
      const lista = await apiRequest('/usuarios');
      setUsuarios(lista.usuarios || lista || []);
    } catch (error) {
      setErro(error.message);
    } finally {
      setSalvando(false);
    }
  };

  const alternarStatus = async (item) => {
    setMensagem('');
    setErro('');
    try {
      const novoAtivo = !item.ativo;
      await apiRequest(`/usuarios/${item.id || item._id}/status`, {
        method: 'PATCH',
        data: { ativo: novoAtivo },
      });

      setUsuarios((prev) =>
        prev.map((u) => (u.id === item.id || u._id === item._id ? { ...u, ativo: novoAtivo } : u))
      );
      setMensagem(`Status de ${item.nome} atualizado.`);
    } catch (error) {
      setErro(error.message);
    }
  };

  const excluirUsuario = async (item) => {
    const uid = item.id || item._id;
    if (!window.confirm(`Deseja realmente excluir o usuário ${item.nome}?`)) return;
    setMensagem('');
    setErro('');
    try {
      await apiRequest(`/usuarios/${uid}`, {
        method: 'DELETE',
      });
      setUsuarios((prev) => prev.filter((u) => (u.id || u._id) !== uid));
      setMensagem(`Usuário ${item.nome} excluído com sucesso.`);
    } catch (error) {
      setErro(error.message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-200/80 pb-4">
        <h2 className="text-2xl font-bold tracking-tight text-slate-900">Minha Conta</h2>
        <p className="text-sm text-slate-500">Gerencie seus dados de acesso e preferências do sistema</p>
      </div>

      {mensagem && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm font-medium text-emerald-800">
          {mensagem}
        </div>
      )}

      {erro && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm font-medium text-rose-800">
          {erro}
        </div>
      )}

      <div className="space-y-6">
        {/* Card Meus Dados */}
        <article className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
          <div className="border-b border-slate-100 bg-slate-50/50 px-6 py-4">
            <h3 className="text-base font-semibold text-slate-900">Meus Dados</h3>
          </div>

          <div className="p-6">
            <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="rounded-lg bg-slate-50 p-3.5">
                <span className="block text-xs font-semibold uppercase tracking-wider text-slate-400">Nome Atual</span>
                <p className="mt-1 text-sm font-bold text-slate-800">{usuario?.nome || '—'}</p>
              </div>

              <div className="rounded-lg bg-slate-50 p-3.5">
                <span className="block text-xs font-semibold uppercase tracking-wider text-slate-400">E-mail</span>
                <p className="mt-1 text-sm font-bold text-slate-800">{usuario?.email || '—'}</p>
              </div>

              <div className="rounded-lg bg-slate-50 p-3.5">
                <span className="block text-xs font-semibold uppercase tracking-wider text-slate-400">Nível de Acesso</span>
                <p className="mt-1">
                  <span className="inline-flex items-center rounded-md border border-blue-200 bg-blue-50 px-2 py-0.5 text-xs font-semibold text-blue-700 uppercase">
                    {usuario?.perfil || 'técnico'}
                  </span>
                </p>
              </div>
            </div>

            <button
              type="button"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition"
              onClick={() => setExpandirDados((v) => !v)}
            >
              {expandirDados ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
              {expandirDados ? 'Ocultar Edição de Perfil' : 'Alterar Meus Dados ou Senha'}
            </button>

            {expandirDados && (
              <form onSubmit={salvarConta} className="mt-6 border-t border-slate-100 pt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700">Nome Completo</label>
                  <input
                    type="text"
                    value={perfil.nome}
                    onChange={(e) => setPerfil({ ...perfil, nome: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700">E-mail</label>
                  <input
                    type="email"
                    value={perfil.email}
                    onChange={(e) => setPerfil({ ...perfil, email: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700">Senha Atual</label>
                  <input
                    type="password"
                    placeholder="Obrigatória para alterar senha"
                    value={senhas.senhaAtual}
                    onChange={(e) => setSenhas({ ...senhas, senhaAtual: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700">Nova Senha</label>
                  <input
                    type="password"
                    placeholder="Mínimo 6 caracteres"
                    value={senhas.novaSenha}
                    onChange={(e) => setSenhas({ ...senhas, novaSenha: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600"
                  />
                </div>

                <div className="sm:col-span-2 pt-2">
                  <button
                    type="submit"
                    disabled={salvando}
                    className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 disabled:opacity-50 transition"
                  >
                    <Save size={16} /> {salvando ? 'Salvando...' : 'Salvar Alterações'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </article>

        {/* Bloco Admin: Cadastro de novos usuários */}
        {ehAdmin && (
          <article className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
            <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/50 px-6 py-4">
              <h3 className="text-base font-semibold text-slate-900">Cadastrar Novo Usuário</h3>
              <button
                type="button"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:text-blue-700 transition"
                onClick={() => setExpandirCadastro((v) => !v)}
              >
                {expandirCadastro ? <ChevronUp size={16} /> : <PlusCircle size={16} />}
                {expandirCadastro ? 'Ocultar' : 'Novo Usuário'}
              </button>
            </div>

            {expandirCadastro && (
              <form onSubmit={cadastrarUsuario} className="p-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700">Nome Completo</label>
                  <input
                    type="text"
                    value={novaConta.nome}
                    onChange={(e) => setNovaConta({ ...novaConta, nome: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700">E-mail</label>
                  <input
                    type="email"
                    value={novaConta.email}
                    onChange={(e) => setNovaConta({ ...novaConta, email: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700">Senha Provisória</label>
                  <input
                    type="password"
                    value={novaConta.senha}
                    onChange={(e) => setNovaConta({ ...novaConta, senha: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700">Data de Nascimento</label>
                  <input
                    type="date"
                    value={novaConta.dataNascimento}
                    onChange={(e) => setNovaConta({ ...novaConta, dataNascimento: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700">Perfil</label>
                  <select
                    value={novaConta.perfil}
                    onChange={(e) => setNovaConta({ ...novaConta, perfil: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600"
                  >
                    <option value="tecnico">Técnico</option>
                    <option value="supervisor">Supervisor</option>
                    <option value="admin">Administrador</option>
                  </select>
                </div>

                <div className="sm:col-span-2 pt-2">
                  <button
                    type="submit"
                    disabled={salvando}
                    className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 disabled:opacity-50 transition"
                  >
                    <PlusCircle size={16} /> Cadastrar Usuário
                  </button>
                </div>
              </form>
            )}
          </article>
        )}

        {/* Tabela de Usuários Cadastrados */}
        {ehAdmin && (
          <article className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
            <div className="border-b border-slate-100 bg-slate-50/50 px-6 py-4">
              <h3 className="text-base font-semibold text-slate-900">Usuários Cadastrados</h3>
            </div>

            {/* Mobile Cards */}
            <div className="divide-y divide-slate-100 min-[1000px]:hidden">
              {(() => {
                const inicio = (paginaAtual - 1) * itensPorPagina;
                const paginados = usuarios.slice(inicio, inicio + itensPorPagina);

                if (paginados.length === 0) {
                  return (
                    <div className="px-6 py-8 text-center text-sm text-slate-400">
                      Nenhum usuário cadastrado.
                    </div>
                  );
                }

                return paginados.map((u) => {
                  const uid = String(u.id || u._id);
                  const isExpanded = expandedUserId === uid;

                  return (
                    <div key={uid} className="p-4 space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-slate-800">{u.nome}</p>
                          <p className="truncate text-xs text-slate-500">{u.email}</p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium ${
                            u.ativo
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : 'bg-slate-100 text-slate-600 border-slate-200'
                          }`}>
                            {u.ativo ? 'Ativo' : 'Inativo'}
                          </span>
                          <button
                            type="button"
                            onClick={() => setExpandedUserId(isExpanded ? null : uid)}
                            className="rounded-lg border border-slate-200 p-1.5 text-slate-500 hover:bg-slate-50"
                            aria-expanded={isExpanded}
                            aria-label="Mostrar detalhes do usuário"
                          >
                            {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                          </button>
                        </div>
                      </div>

                      {isExpanded && (
                        <div className="space-y-3 rounded-lg bg-slate-50 p-3 text-xs text-slate-600">
                          <div>
                            <span className="block text-[10px] font-semibold uppercase text-slate-400">Perfil</span>
                            <span className="mt-0.5 inline-flex items-center rounded-md border border-slate-200 bg-white px-2 py-0.5 text-xs font-medium text-slate-700 capitalize">
                              {u.perfil}
                            </span>
                          </div>
                          <div className="flex items-center justify-end gap-2 border-t border-slate-200/70 pt-2">
                            <button
                              type="button"
                              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
                              onClick={() => alternarStatus(u)}
                            >
                              <RefreshCw size={13} /> Status
                            </button>
                            <button
                              type="button"
                              className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 text-xs font-medium text-rose-700 hover:bg-rose-100"
                              onClick={() => excluirUsuario(u)}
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
                    <th className="px-6 py-3">Nome</th>
                    <th className="px-6 py-3">E-mail</th>
                    <th className="px-6 py-3">Perfil</th>
                    <th className="px-6 py-3">Status</th>
                    <th className="px-6 py-3 text-right">Ação</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {(() => {
                    const inicio = (paginaAtual - 1) * itensPorPagina;
                    const paginados = usuarios.slice(inicio, inicio + itensPorPagina);

                    if (paginados.length === 0) {
                      return (
                        <tr>
                          <td colSpan={5} className="px-6 py-8 text-center text-sm text-slate-400">
                            Nenhum usuário cadastrado.
                          </td>
                        </tr>
                      );
                    }

                    return paginados.map((u) => {
                      const uid = u.id || u._id;
                      return (
                        <tr key={uid} className="hover:bg-slate-50/60 transition">
                          <td className="px-6 py-3.5 font-medium text-slate-800">{u.nome}</td>
                          <td className="px-6 py-3.5 text-slate-600">{u.email}</td>
                          <td className="px-6 py-3.5">
                            <span className="inline-flex items-center rounded-md border border-slate-200 bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700 capitalize">
                              {u.perfil}
                            </span>
                          </td>
                          <td className="px-6 py-3.5">
                            <span className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium ${
                              u.ativo
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                : 'bg-slate-100 text-slate-600 border-slate-200'
                            }`}>
                              {u.ativo ? 'Ativo' : 'Inativo'}
                            </span>
                          </td>
                          <td className="px-6 py-3.5 text-right">
                            <div className="flex items-center justify-end gap-1">
                              <button
                                className="rounded-lg p-1.5 text-slate-400 hover:bg-blue-50 hover:text-blue-600 transition"
                                title="Editar usuário"
                                onClick={() => abrirEdicaoUsuario(u)}
                              >
                                <Pencil size={14} />
                              </button>
                              <button
                                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition"
                                title="Alternar Ativo/Inativo"
                                onClick={() => alternarStatus(u)}
                              >
                                <RefreshCw size={14} />
                              </button>
                              <button
                                className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition"
                                title="Excluir usuário"
                                onClick={() => excluirUsuario(u)}
                              >
                                <Trash2 size={14} />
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
              const totalPaginas = Math.ceil(usuarios.length / itensPorPagina) || 1;
              const inicioIndex = usuarios.length === 0 ? 0 : (paginaAtual - 1) * itensPorPagina + 1;
              const fimIndex = Math.min(paginaAtual * itensPorPagina, usuarios.length);

              return (
                <div className="flex flex-col sm:flex-row items-center justify-between border-t border-slate-100 p-4 text-xs text-slate-500 gap-3">
                  <div className="flex flex-wrap items-center gap-3">
                    <span>
                      Mostrando <strong>{inicioIndex}</strong> a <strong>{fimIndex}</strong> de <strong>{usuarios.length}</strong> usuários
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
          </article>
        )}
      </div>

      {usuarioEditando && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
              <h3 className="text-base font-semibold text-slate-800">Editar Usuário</h3>
              <button
                type="button"
                onClick={() => setUsuarioEditando(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition"
              >
                <X size={18} />
              </button>
            </div>
            <form onSubmit={salvarEdicaoUsuario} className="space-y-4 p-6">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">Nome</label>
                <input
                  type="text"
                  required
                  value={usuarioEditando.nome}
                  onChange={(e) => setUsuarioEditando({ ...usuarioEditando, nome: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">Email</label>
                <input
                  type="email"
                  required
                  value={usuarioEditando.email}
                  onChange={(e) => setUsuarioEditando({ ...usuarioEditando, email: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">Data de Nascimento</label>
                <input
                  type="date"
                  required
                  value={usuarioEditando.dataNascimento}
                  onChange={(e) => setUsuarioEditando({ ...usuarioEditando, dataNascimento: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">Perfil</label>
                <select
                  value={usuarioEditando.perfil}
                  onChange={(e) => setUsuarioEditando({ ...usuarioEditando, perfil: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
                >
                  <option value="tecnico">Técnico</option>
                  <option value="supervisor">Supervisor</option>
                  <option value="admin">Administrador</option>
                </select>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setUsuarioEditando(null)}
                  className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 transition"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={salvando}
                  className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50 transition"
                >
                  <Save size={15} />
                  {salvando ? 'Salvando...' : 'Salvar'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Usuarios;
