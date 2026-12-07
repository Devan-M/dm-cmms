const express = require('express'); // Importa o Express
const router = express.Router(); // Cria um agrupador de rotas
const equipamentoController = require('../controllers/equipamentoController'); // Importa as funções de equipamento
const authMiddleware = require('../middleware/auth'); // Importa a verificação de login (JWT)

// Exige que o usuário esteja logado em todas as rotas abaixo
router.use(authMiddleware);

router.post('/', equipamentoController.criarEquipamento); // Cadastra um novo equipamento
router.get('/', equipamentoController.listarEquipamentos); // Lista todos os equipamentos
router.get('/:id', equipamentoController.obterEquipamento); // Busca um equipamento pelo ID
router.put('/:id', equipamentoController.atualizarEquipamento); // Atualiza um equipamento pelo ID
router.delete('/:id', equipamentoController.deletarEquipamento); // Exclui um equipamento pelo ID

module.exports = router; // Exporta as rotas para o app.js
