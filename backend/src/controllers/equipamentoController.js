const Equipamento = require('../models/Equipamento'); // Importa o modelo de Equipamento do banco

// POST - Cadastra um novo equipamento
const criarEquipamento = async (req, res) => {
  try { // Tenta salvar o equipamento
    const { codigo, nome, setor, criticidade, status, fabricante, modelo, localizacao, tensao, dataInstalacao } = req.body; // Pega os dados enviados no corpo da requisição

    if (!codigo || !nome || !setor) { // Confere se os campos obrigatórios foram preenchidos
      return res.status(400).json({ // Retorna erro 400 (Dados inválidos)
        sucesso: false, // Indica falha
        mensagem: 'Código, nome e setor são obrigatórios' // Mensagem explicando o que faltou
      });
    }

    const existente = await Equipamento.findOne({ codigo: codigo.toUpperCase() }); // Procura se já existe um equipamento com esse código
    if (existente) { // Se já existir:
      return res.status(400).json({ // Retorna erro 400
        sucesso: false, // Indica falha
        mensagem: 'Já existe um equipamento cadastrado com este código' // Avisa que o código está duplicado
      });
    }

    const equipamento = await Equipamento.create({ // Cria e salva o equipamento no MongoDB
      codigo, // Código único
      nome, // Nome do equipamento
      setor, // Setor onde fica
      criticidade, // Nível de importância
      status, // Situação atual (Operacional, etc.)
      fabricante, // Marca/fabricante
      modelo, // Modelo
      localizacao, // Onde está instalado
      tensao, // Voltagem
      dataInstalacao // Data de instalação
    });

    return res.status(201).json({ // Retorna 201 (Criado com sucesso)
      sucesso: true, // Indica sucesso
      mensagem: 'Equipamento cadastrado com sucesso', // Mensagem de confirmação
      equipamento: equipamento.toJSON() // Envia os dados do equipamento salvo
    });
  } catch (erro) { // Se der algum erro ao salvar:
    return res.status(400).json({ // Retorna erro 400
      sucesso: false, // Indica falha
      mensagem: erro.message // Mostra o motivo do erro
    });
  }
};

// GET - Lista todos os equipamentos (pode filtrar por setor ou status)
const listarEquipamentos = async (req, res) => {
  try { // Tenta buscar os equipamentos
    const { setor, status } = req.query; // Pega os filtros da URL (ex: ?setor=Usinagem)
    const filtro = {}; // Começa com filtro vazio (traz tudo)

    if (setor) filtro.setor = setor; // Se veio setor, filtra por ele
    if (status) filtro.status = status; // Se veio status, filtra por ele

    const equipamentos = await Equipamento.find(filtro).sort({ codigo: 1 }); // Busca no banco e ordena pelo código

    return res.json({ // Devolve a lista encontrada
      sucesso: true, // Indica sucesso
      total: equipamentos.length, // Quantidade de equipamentos encontrados
      equipamentos: equipamentos.map(e => e.toJSON()) // Converte cada item para JSON limpo
    });
  } catch (erro) { // Se der erro na consulta:
    return res.status(500).json({ // Retorna erro 500 (Erro interno)
      sucesso: false, // Indica falha
      mensagem: erro.message // Mensagem do erro
    });
  }
};

// GET - Busca um único equipamento pelo ID
const obterEquipamento = async (req, res) => {
  try { // Tenta buscar pelo ID
    const { id } = req.params; // Pega o ID que veio na URL
    const equipamento = await Equipamento.findById(id); // Procura no banco por esse ID

    if (!equipamento) { // Se não encontrar:
      return res.status(404).json({ // Retorna erro 404 (Não encontrado)
        sucesso: false, // Indica falha
        mensagem: 'Equipamento não encontrado' // Mensagem de aviso
      });
    }

    return res.json({ // Se encontrou, devolve o equipamento
      sucesso: true, // Indica sucesso
      equipamento: equipamento.toJSON() // Dados do equipamento
    });
  } catch (erro) { // Se o ID for inválido:
    return res.status(400).json({ // Retorna erro 400
      sucesso: false, // Indica falha
      mensagem: 'ID inválido ou erro na busca' // Mensagem de erro
    });
  }
};

// PUT - Atualiza os dados de um equipamento
const atualizarEquipamento = async (req, res) => {
  try { // Tenta atualizar
    const { id } = req.params; // Pega o ID da URL
    const dados = req.body; // Pega os novos dados enviados

    const equipamento = await Equipamento.findByIdAndUpdate(id, dados, { // Atualiza no banco
      returnDocument: 'after', // Retorna o equipamento já atualizado
      runValidators: true // Garante que as regras do schema continuem valendo
    });

    if (!equipamento) { // Se não achar o equipamento:
      return res.status(404).json({ // Retorna erro 404
        sucesso: false, // Indica falha
        mensagem: 'Equipamento não encontrado' // Mensagem de aviso
      });
    }

    return res.json({ // Devolve o equipamento atualizado
      sucesso: true, // Indica sucesso
      mensagem: 'Equipamento atualizado com sucesso', // Mensagem de confirmação
      equipamento: equipamento.toJSON() // Dados atualizados
    });
  } catch (erro) { // Se der erro na atualização:
    return res.status(400).json({ // Retorna erro 400
      sucesso: false, // Indica falha
      mensagem: erro.message // Mensagem do erro
    });
  }
};

// DELETE - Remove um equipamento do banco
const deletarEquipamento = async (req, res) => {
  try { // Tenta excluir
    const { id } = req.params; // Pega o ID da URL
    const equipamento = await Equipamento.findByIdAndDelete(id); // Procura e apaga do banco

    if (!equipamento) { // Se não existir:
      return res.status(404).json({ // Retorna erro 404
        sucesso: false, // Indica falha
        mensagem: 'Equipamento não encontrado' // Mensagem de aviso
      });
    }

    return res.json({ // Confirma a exclusão
      sucesso: true, // Indica sucesso
      mensagem: 'Equipamento removido com sucesso' // Mensagem de confirmação
    });
  } catch (erro) { // Se o ID for inválido ou der erro:
    return res.status(400).json({ // Retorna erro 400
      sucesso: false, // Indica falha
      mensagem: 'ID inválido ou erro ao remover' // Mensagem de erro
    });
  }
};

module.exports = { // Exporta todas as funções para as rotas
  criarEquipamento, // Criar
  listarEquipamentos, // Listar
  obterEquipamento, // Buscar por ID
  atualizarEquipamento, // Atualizar
  deletarEquipamento // Excluir
};
