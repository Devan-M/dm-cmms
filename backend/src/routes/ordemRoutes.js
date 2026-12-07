const express = require('express'); // Importa o Express
const router = express.Router(); // Cria um agrupador de rotas
const ordemController = require('../controllers/ordemController'); // Importa as funções de ordens de serviço
const authMiddleware = require('../middleware/auth'); // Importa a verificação de login (JWT)

// Exige que o usuário esteja logado em todas as rotas abaixo
router.use(authMiddleware);

router.post('/', ordemController.criarOrdem); // Abre uma nova ordem de serviço
router.get('/', ordemController.listarOrdens); // Lista todas as ordens de serviço
router.get('/:id', ordemController.obterOrdem); // Busca uma ordem pelo ID
router.put('/:id', ordemController.atualizarOrdem); // Atualiza uma ordem pelo ID
router.delete('/:id', ordemController.deletarOrdem); // Exclui uma ordem pelo ID

module.exports = router; // Exporta as rotas para o app.js
