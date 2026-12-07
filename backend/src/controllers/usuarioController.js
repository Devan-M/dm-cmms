const jwt = require('jsonwebtoken'); // Importa a biblioteca que gera tokens de login (JWT)
const Usuario = require('../models/Usuario'); // Importa o modelo de Usuário do banco

// Função auxiliar que cria um token JWT com os dados básicos do usuário
const gerarToken = (usuario) => {
  const secret = process.env.JWT_SECRET || 'dm_cmms_jwt_secret_key_2026'; // Chave secreta para assinar o token
  const expiresIn = process.env.JWT_EXPIRES_IN || '1d'; // Tempo de validade do token (padrão: 1 dia)

  return jwt.sign( // Gera e retorna o token assinado
    { // Dados que vão dentro do token:
      id: usuario._id, // ID do usuário
      email: usuario.email, // E-mail do usuário
      perfil: usuario.perfil // Perfil (admin, tecnico ou supervisor)
    },
    secret, // Chave usada na assinatura
    { expiresIn } // Validade
  );
};

// POST - Cria uma nova conta de usuário (rota pública)
const criarUsuario = async (req, res) => {
  try { // Tenta cadastrar o usuário
    const { nome, dataNascimento, email, senha } = req.body; // Pega os dados enviados pelo formulário

    if (!nome || !dataNascimento || !email || !senha) { // Confere se todos os campos obrigatórios vieram
      return res.status(400).json({ // Retorna erro 400
        sucesso: false, // Indica falha
        mensagem: 'Nome, data de nascimento, email e senha são obrigatórios' // Mensagem de aviso
      });
    }

    const usuarioExistente = await Usuario.findOne({ email }); // Verifica se já existe alguém com esse e-mail
    if (usuarioExistente) { // Se já existir:
      return res.status(400).json({ // Retorna erro 400
        sucesso: false, // Indica falha
        mensagem: 'Email já cadastrado' // Avisa que o e-mail já está em uso
      });
    }

    const usuario = await Usuario.create({ // Salva o novo usuário no banco
      nome, // Nome completo
      dataNascimento, // Data de nascimento
      email, // E-mail
      senha, // Senha (será criptografada automaticamente antes de salvar)
      perfil: 'tecnico' // Força o perfil padrão para impedir que alguém se cadastre como admin
    });

    const token = gerarToken(usuario); // Já gera um token de acesso para o usuário entrar logado

    return res.status(201).json({ // Retorna 201 (Criado)
      sucesso: true, // Indica sucesso
      mensagem: 'Usuário criado com sucesso', // Mensagem de confirmação
      usuario: usuario.toJSON(), // Dados do usuário (sem a senha)
      token // Token JWT
    });
  } catch (erro) { // Se der erro ao salvar:
    return res.status(400).json({ // Retorna erro 400
      sucesso: false, // Indica falha
      mensagem: erro.message // Mensagem do erro
    });
  }
};

// POST - Faz login e devolve o token JWT
const autenticar = async (req, res) => {
  try { // Tenta autenticar
    const { email, senha } = req.body; // Pega e-mail e senha enviados

    if (!email || !senha) { // Confere se os dois foram preenchidos
      return res.status(400).json({ // Retorna erro 400
        sucesso: false, // Indica falha
        mensagem: 'Email e senha são obrigatórios' // Mensagem de aviso
      });
    }

    const usuario = await Usuario.findOne({ email }); // Procura o usuário pelo e-mail

    if (!usuario) { // Se não achar:
      return res.status(401).json({ // Retorna erro 401 (Não autorizado)
        sucesso: false, // Indica falha
        mensagem: 'Credenciais inválidas' // Mensagem genérica por segurança
      });
    }

    if (usuario.bloqueado) { // Se a conta estiver bloqueada por excesso de erros:
      return res.status(403).json({ // Retorna erro 403 (Acesso negado)
        sucesso: false, // Indica falha
        mensagem: 'Usuário bloqueado por múltiplas tentativas' // Avisa do bloqueio
      });
    }

    if (!usuario.ativo) { // Se a conta estiver desativada:
      return res.status(403).json({ // Retorna erro 403
        sucesso: false, // Indica falha
        mensagem: 'Usuário inativo' // Avisa que está inativo
      });
    }

    const senhaValida = await usuario.validarSenha(senha); // Compara a senha digitada com a senha criptografada

    if (!senhaValida) { // Se a senha estiver errada:
      await usuario.registrarTentativaFalha(); // Soma uma tentativa errada (pode bloquear a conta)
      return res.status(401).json({ // Retorna erro 401
        sucesso: false, // Indica falha
        mensagem: 'Credenciais inválidas' // Mensagem de erro
      });
    }

    await usuario.registrarAcesso(); // Zera tentativas erradas e salva a data do último acesso
    const token = gerarToken(usuario); // Gera o token JWT de sessão

    return res.json({ // Devolve o token e os dados do usuário
      sucesso: true, // Indica sucesso
      mensagem: 'Autenticação bem-sucedida', // Mensagem de confirmação
      token, // Token JWT
      usuario: usuario.toJSON() // Dados do usuário
    });
  } catch (erro) { // Se der erro inesperado:
    return res.status(500).json({ // Retorna erro 500
      sucesso: false, // Indica falha
      mensagem: erro.message // Mensagem do erro
    });
  }
};

// GET - Lista todos os usuários (apenas admin)
const listarUsuarios = async (req, res) => {
  try { // Tenta buscar todos os usuários
    const usuarios = await Usuario.find(); // Busca todos no banco
    return res.json({ // Devolve a lista
      sucesso: true, // Indica sucesso
      total: usuarios.length, // Quantidade de usuários
      usuarios: usuarios.map(u => u.toJSON()) // Converte cada usuário para JSON sem senha
    });
  } catch (erro) { // Se der erro:
    return res.status(500).json({ // Retorna erro 500
      sucesso: false, // Indica falha
      mensagem: erro.message // Mensagem do erro
    });
  }
};

// GET - Busca os dados do usuário que está logado
const obterPerfil = async (req, res) => {
  try { // Tenta buscar o usuário
    const usuario = await Usuario.findById(req.usuario.id); // Usa o ID que veio dentro do token JWT

    if (!usuario) { // Se o usuário não existir mais no banco:
      return res.status(401).json({ // Retorna erro 401
        sucesso: false, // Indica falha
        mensagem: 'Sessão inválida: usuário não encontrado' // Mensagem de aviso
      });
    }

    if (usuario.bloqueado || !usuario.ativo) { // Se a conta foi bloqueada ou desativada:
      return res.status(403).json({ // Retorna erro 403
        sucesso: false, // Indica falha
        mensagem: 'Usuário inativo ou bloqueado' // Mensagem de aviso
      });
    }

    return res.json({ // Devolve os dados do usuário logado
      sucesso: true, // Indica sucesso
      usuario: usuario.toJSON() // Dados sem a senha
    });
  } catch (erro) { // Se der erro:
    return res.status(500).json({ // Retorna erro 500
      sucesso: false, // Indica falha
      mensagem: erro.message // Mensagem do erro
    });
  }
};

// PUT - Atualiza os dados e/ou a senha do próprio usuário logado
const atualizarPerfil = async (req, res) => {
  try { // Tenta atualizar o perfil
    const { nome, email, dataNascimento, senhaAtual, novaSenha } = req.body; // Pega os dados enviados
    const usuario = await Usuario.findById(req.usuario.id); // Busca o usuário logado no banco

    if (!usuario) { // Se não achar:
      return res.status(404).json({ // Retorna erro 404
        sucesso: false, // Indica falha
        mensagem: 'Usuário não encontrado' // Mensagem de aviso
      });
    }

    if (nome) usuario.nome = nome; // Atualiza o nome, se enviado
    if (email) usuario.email = email; // Atualiza o e-mail, se enviado
    if (dataNascimento) usuario.dataNascimento = dataNascimento; // Atualiza a data de nascimento, se enviada

    if (novaSenha) { // Se o usuário pediu para trocar a senha:
      if (!senhaAtual) { // Confere se ele informou a senha atual
        return res.status(400).json({ // Retorna erro 400
          sucesso: false, // Indica falha
          mensagem: 'Senha atual é obrigatória para alterar a senha' // Mensagem de aviso
        });
      }

      const senhaValida = await usuario.validarSenha(senhaAtual); // Verifica se a senha atual está correta
      if (!senhaValida) { // Se estiver errada:
        return res.status(400).json({ // Retorna erro 400
          sucesso: false, // Indica falha
          mensagem: 'Senha atual incorreta' // Mensagem de erro
        });
      }

      usuario.senha = novaSenha; // Define a nova senha (será criptografada ao salvar)
    }

    await usuario.save(); // Salva as alterações no banco

    return res.json({ // Devolve o perfil atualizado
      sucesso: true, // Indica sucesso
      mensagem: 'Perfil atualizado com sucesso', // Mensagem de confirmação
      usuario: usuario.toJSON() // Dados atualizados
    });
  } catch (erro) { // Se der erro:
    return res.status(400).json({ // Retorna erro 400
      sucesso: false, // Indica falha
      mensagem: erro.message // Mensagem do erro
    });
  }
};

// PATCH - Ativa ou desativa um usuário (apenas admin)
const alternarStatusUsuario = async (req, res) => {
  try { // Tenta alterar o status
    const { id } = req.params; // Pega o ID da URL
    const { ativo } = req.body; // Pega o novo estado (true ou false)

    const usuario = await Usuario.findByIdAndUpdate( // Atualiza no banco
      id, // ID do usuário
      { ativo: Boolean(ativo) }, // Converte para verdadeiro/falso
      { returnDocument: 'after', runValidators: true } // Retorna o usuário atualizado
    );

    if (!usuario) { // Se não achar:
      return res.status(404).json({ // Retorna erro 404
        sucesso: false, // Indica falha
        mensagem: 'Usuário não encontrado' // Mensagem de aviso
      });
    }

    return res.json({ // Devolve o usuário atualizado
      sucesso: true, // Indica sucesso
      mensagem: 'Status atualizado com sucesso', // Mensagem de confirmação
      usuario: usuario.toJSON() // Dados atualizados
    });
  } catch (erro) { // Se der erro:
    return res.status(400).json({ // Retorna erro 400
      sucesso: false, // Indica falha
      mensagem: erro.message // Mensagem do erro
    });
  }
};

// GET - Busca um usuário específico pelo ID (apenas admin)
const obterUsuario = async (req, res) => {
  try { // Tenta buscar
    const { id } = req.params; // Pega o ID da URL
    const usuario = await Usuario.findById(id); // Procura no banco

    if (!usuario) { // Se não achar:
      return res.status(404).json({ // Retorna erro 404
        sucesso: false, // Indica falha
        mensagem: 'Usuário não encontrado' // Mensagem de aviso
      });
    }

    return res.json({ // Devolve o usuário
      sucesso: true, // Indica sucesso
      usuario: usuario.toJSON() // Dados do usuário
    });
  } catch (erro) { // Se o ID for inválido:
    return res.status(400).json({ // Retorna erro 400
      sucesso: false, // Indica falha
      mensagem: 'ID inválido ou erro na busca' // Mensagem de erro
    });
  }
};

// PUT - Edita os dados de um usuário pelo ID (apenas admin)
const atualizarUsuario = async (req, res) => {
  try { // Tenta atualizar
    const { id } = req.params; // Pega o ID da URL
    const dados = req.body; // Pega os novos dados

    delete dados.senha; // Remove a senha para não sobrescrever sem criptografia

    const usuario = await Usuario.findByIdAndUpdate(id, dados, { // Atualiza no banco
      returnDocument: 'after', // Retorna o usuário atualizado
      runValidators: true // Valida os campos
    });

    if (!usuario) { // Se não achar:
      return res.status(404).json({ // Retorna erro 404
        sucesso: false, // Indica falha
        mensagem: 'Usuário não encontrado' // Mensagem de aviso
      });
    }

    return res.json({ // Devolve o usuário atualizado
      sucesso: true, // Indica sucesso
      mensagem: 'Usuário atualizado com sucesso', // Mensagem de confirmação
      usuario: usuario.toJSON() // Dados atualizados
    });
  } catch (erro) { // Se der erro:
    return res.status(400).json({ // Retorna erro 400
      sucesso: false, // Indica falha
      mensagem: erro.message // Mensagem do erro
    });
  }
};

// DELETE - Remove um usuário do banco (apenas admin)
const deletarUsuario = async (req, res) => {
  try { // Tenta excluir
    const { id } = req.params; // Pega o ID da URL
    const usuario = await Usuario.findByIdAndDelete(id); // Procura e apaga do banco

    if (!usuario) { // Se não existir:
      return res.status(404).json({ // Retorna erro 404
        sucesso: false, // Indica falha
        mensagem: 'Usuário não encontrado' // Mensagem de aviso
      });
    }

    return res.json({ // Confirma a exclusão
      sucesso: true, // Indica sucesso
      mensagem: 'Usuário deletado com sucesso' // Mensagem de confirmação
    });
  } catch (erro) { // Se der erro:
    return res.status(400).json({ // Retorna erro 400
      sucesso: false, // Indica falha
      mensagem: 'ID inválido ou erro ao deletar' // Mensagem de erro
    });
  }
};

// POST - Cria um novo usuário com perfil escolhido (apenas admin)
const criarUsuarioAdmin = async (req, res) => {
  try {
    const { nome, dataNascimento, email, senha, perfil } = req.body;

    if (!nome || !dataNascimento || !email || !senha) {
      return res.status(400).json({
        sucesso: false,
        mensagem: 'Nome, data de nascimento, email e senha são obrigatórios'
      });
    }

    const usuarioExistente = await Usuario.findOne({ email });
    if (usuarioExistente) {
      return res.status(400).json({
        sucesso: false,
        mensagem: 'Email já cadastrado'
      });
    }

    const usuario = await Usuario.create({
      nome,
      dataNascimento,
      email,
      senha,
      perfil: perfil || 'tecnico'
    });

    return res.status(201).json({
      sucesso: true,
      mensagem: 'Usuário criado com sucesso',
      usuario: usuario.toJSON()
    });
  } catch (erro) {
    return res.status(400).json({
      sucesso: false,
      mensagem: erro.message
    });
  }
};

module.exports = { // Exporta todas as funções para as rotas
  criarUsuario, // Criar conta
  criarUsuarioAdmin, // Criar usuário (admin)
  autenticar, // Fazer login
  listarUsuarios, // Listar todos
  obterPerfil, // Ver próprio perfil
  atualizarPerfil, // Editar próprio perfil e senha
  alternarStatusUsuario, // Ativar/desativar
  obterUsuario, // Buscar por ID
  atualizarUsuario, // Editar por ID
  deletarUsuario // Excluir
};
