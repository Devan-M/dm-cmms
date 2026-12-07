const Equipamento = require('../models/Equipamento'); // Importa o modelo de Equipamentos do banco
const OrdemServico = require('../models/OrdemServico'); // Importa o modelo de Ordens de Serviço do banco
const Usuario = require('../models/Usuario'); // Importa o modelo de Usuários do banco

// Função que calcula os números gerais para mostrar no painel inicial (Dashboard)
const obterResumo = async (req, res) => {
  try { // Tenta buscar os dados no banco
    const totalEquipamentos = await Equipamento.countDocuments(); // Conta quantos equipamentos existem no total
    const equipamentosOperacionais = await Equipamento.countDocuments({ status: 'Operacional' }); // Conta os que estão funcionando
    const equipamentosManutencao = await Equipamento.countDocuments({ status: 'Em Manutenção' }); // Conta os que estão em manutenção

    const totalOrdens = await OrdemServico.countDocuments(); // Conta todas as ordens de serviço
    const ordensAbertas = await OrdemServico.countDocuments({ status: 'Em Aberto' }); // Conta as ordens recém-abertas
    const ordensAndamento = await OrdemServico.countDocuments({ status: 'Em Andamento' }); // Conta as que estão sendo feitas
    const ordensConcluidas = await OrdemServico.countDocuments({ status: 'Concluída' }); // Conta as já finalizadas

    const totalUsuarios = await Usuario.countDocuments(); // Conta quantos usuários estão cadastrados

    // Calcula a porcentagem de equipamentos funcionando (se não houver nenhum, mostra 100%)
    const disponibilidadeGeral = totalEquipamentos > 0 
      ? ((equipamentosOperacionais / totalEquipamentos) * 100).toFixed(1) + '%' 
      : '100%';

    return res.json({ // Devolve todos os números calculados para o frontend
      sucesso: true, // Indica que deu tudo certo
      indicadores: { // Objeto com os totais
        totalEquipamentos, // Total de equipamentos
        equipamentosOperacionais, // Total funcionando
        equipamentosManutencao, // Total em manutenção
        disponibilidadeGeral, // Porcentagem de disponibilidade
        totalOrdens, // Total de ordens
        ordensAbertas, // Ordens em aberto
        ordensAndamento, // Ordens em andamento
        ordensConcluidas, // Ordens concluídas
        totalUsuarios // Total de usuários
      }
    });
  } catch (erro) { // Se der algum erro ao consultar o banco:
    return res.status(500).json({ // Retorna erro 500 (Erro interno do servidor)
      sucesso: false, // Indica falha
      mensagem: erro.message // Mostra a mensagem do erro
    });
  }
};

module.exports = { // Exporta a função para ser usada na rota do dashboard
  obterResumo
};
