const OrdemServico = require('../models/OrdemServico'); // Importa o modelo de Ordem de Serviço
const Equipamento = require('../models/Equipamento'); // Importa o modelo de Equipamento

// POST - Abre uma nova Ordem de Serviço
const criarOrdem = async (req, res) => {
  try { // Tenta criar a ordem
    const { codigoEquipamento, tipo, prioridade, responsavel, descricao } = req.body; // Pega os dados enviados

    if (!codigoEquipamento || !descricao) { // Confere se informou o equipamento e o problema
      return res.status(400).json({ // Retorna erro 400
        sucesso: false, // Indica falha
        mensagem: 'Código do equipamento e descrição são obrigatórios' // Mensagem de aviso
      });
    }

    const eq = await Equipamento.findOne({ codigo: codigoEquipamento.toUpperCase() }); // Procura o equipamento pelo código
    const nomeEquipamento = eq ? eq.nome : req.body.nomeEquipamento || 'Equipamento não especificado'; // Usa o nome do equipamento achado ou o enviado

    const ultimaOS = await OrdemServico.findOne().sort({ numero: -1 }); // Busca a ordem com maior número
    const proximoNumero = ultimaOS ? ultimaOS.numero + 1 : 1001; // Soma 1 no número (ou começa em 1001)

    const novaOS = await OrdemServico.create({ // Salva a nova ordem no banco
      numero: proximoNumero, // Número sequencial da OS
      equipamento: eq ? eq._id : undefined, // Liga ao ID do equipamento, se existir
      codigoEquipamento: codigoEquipamento.toUpperCase(), // Código em maiúsculas
      nomeEquipamento, // Nome do equipamento
      tipo, // Tipo (Corretiva, Preventiva, etc.)
      prioridade, // Prioridade (Alta, Média, Baixa)
      responsavel, // Quem vai executar
      descricao // O que precisa ser feito
    });

    if (eq && tipo === 'Corretiva') { // Se for manutenção corretiva:
      eq.status = 'Em Manutenção'; // Muda o status do equipamento para "Em Manutenção"
      await eq.save(); // Salva a alteração do equipamento
    }

    return res.status(201).json({ // Retorna 201 (Criado)
      sucesso: true, // Indica sucesso
      mensagem: 'Ordem de Serviço criada com sucesso', // Mensagem de confirmação
      ordem: novaOS.toJSON() // Envia a ordem criada
    });
  } catch (erro) { // Se der erro:
    return res.status(400).json({ // Retorna erro 400
      sucesso: false, // Indica falha
      mensagem: erro.message // Motivo do erro
    });
  }
};

// GET - Lista todas as Ordens de Serviço (pode filtrar por status, prioridade ou tipo)
const listarOrdens = async (req, res) => {
  try { // Tenta buscar as ordens
    const { status, prioridade, tipo } = req.query; // Pega os filtros da URL
    const filtro = {}; // Começa sem filtros

    if (status) filtro.status = status; // Filtra por status, se informado
    if (prioridade) filtro.prioridade = prioridade; // Filtra por prioridade, se informada
    if (tipo) filtro.tipo = tipo; // Filtra por tipo, se informado

    const ordens = await OrdemServico.find(filtro).sort({ numero: -1 }); // Busca no banco da mais nova para a mais antiga

    return res.json({ // Devolve a lista
      sucesso: true, // Indica sucesso
      total: ordens.length, // Quantidade encontrada
      ordens: ordens.map(o => o.toJSON()) // Converte cada ordem para JSON limpo
    });
  } catch (erro) { // Se der erro na busca:
    return res.status(500).json({ // Retorna erro 500
      sucesso: false, // Indica falha
      mensagem: erro.message // Mensagem do erro
    });
  }
};

// GET - Busca uma Ordem de Serviço pelo ID
const obterOrdem = async (req, res) => {
  try { // Tenta buscar pelo ID
    const { id } = req.params; // Pega o ID da URL
    const ordem = await OrdemServico.findById(id); // Procura no banco

    if (!ordem) { // Se não achar:
      return res.status(404).json({ // Retorna erro 404
        sucesso: false, // Indica falha
        mensagem: 'Ordem de Serviço não encontrada' // Mensagem de aviso
      });
    }

    return res.json({ // Devolve a ordem encontrada
      sucesso: true, // Indica sucesso
      ordem: ordem.toJSON() // Dados da ordem
    });
  } catch (erro) { // Se o ID for inválido:
    return res.status(400).json({ // Retorna erro 400
      sucesso: false, // Indica falha
      mensagem: 'ID inválido ou erro na busca' // Mensagem de erro
    });
  }
};

// PUT - Atualiza uma Ordem de Serviço
const atualizarOrdem = async (req, res) => {
  try { // Tenta atualizar
    const { id } = req.params; // Pega o ID da URL
    const dados = req.body; // Pega os dados enviados

    if (dados.status === 'Em Andamento' && !dados.dataExecucao) { // Se começou a execução agora:
      dados.dataExecucao = new Date().toISOString(); // Registra a data/hora de início
    }

    if (dados.status === 'Concluída' && !dados.dataConclusao) { // Se foi concluída agora:
      dados.dataConclusao = new Date().toISOString(); // Registra a data/hora de conclusão
    }

    const ordem = await OrdemServico.findByIdAndUpdate(id, dados, { // Atualiza no banco
      returnDocument: 'after', // Retorna a ordem já atualizada
      runValidators: true // Valida os campos segundo o schema
    });

    if (!ordem) { // Se não achar a ordem:
      return res.status(404).json({ // Retorna erro 404
        sucesso: false, // Indica falha
        mensagem: 'Ordem de Serviço não encontrada' // Mensagem de aviso
      });
    }

    if (dados.status === 'Concluída' && ordem.codigoEquipamento) { // Se a ordem foi concluída:
      await Equipamento.findOneAndUpdate( // Libera o equipamento vinculado
        { codigo: ordem.codigoEquipamento }, // Procura pelo código do equipamento
        { status: 'Operacional' } // Volta o status dele para "Operacional"
      );
    }

    return res.json({ // Devolve a ordem atualizada
      sucesso: true, // Indica sucesso
      mensagem: 'Ordem de Serviço atualizada com sucesso', // Mensagem de confirmação
      ordem: ordem.toJSON() // Dados atualizados
    });
  } catch (erro) { // Se der erro ao atualizar:
    return res.status(400).json({ // Retorna erro 400
      sucesso: false, // Indica falha
      mensagem: erro.message // Mensagem do erro
    });
  }
};

// DELETE - Remove uma Ordem de Serviço
const deletarOrdem = async (req, res) => {
  try { // Tenta excluir
    const { id } = req.params; // Pega o ID da URL
    const ordem = await OrdemServico.findByIdAndDelete(id); // Procura e apaga do banco

    if (!ordem) { // Se não existir:
      return res.status(404).json({ // Retorna erro 404
        sucesso: false, // Indica falha
        mensagem: 'Ordem de Serviço não encontrada' // Mensagem de aviso
      });
    }

    return res.json({ // Confirma a exclusão
      sucesso: true, // Indica sucesso
      mensagem: 'Ordem de Serviço removida com sucesso' // Mensagem de confirmação
    });
  } catch (erro) { // Se der erro:
    return res.status(400).json({ // Retorna erro 400
      sucesso: false, // Indica falha
      mensagem: 'ID inválido ou erro ao remover' // Mensagem de erro
    });
  }
};

module.exports = { // Exporta todas as funções para as rotas
  criarOrdem, // Criar
  listarOrdens, // Listar
  obterOrdem, // Buscar por ID
  atualizarOrdem, // Atualizar
  deletarOrdem // Excluir
};
