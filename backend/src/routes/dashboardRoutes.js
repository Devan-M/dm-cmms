const express = require('express'); // Importa o Express
const router = express.Router(); // Cria um agrupador de rotas
const dashboardController = require('../controllers/dashboardController'); // Importa a função de resumo do painel
const authMiddleware = require('../middleware/auth'); // Importa a verificação de login (JWT)

router.get('/resumo', authMiddleware, dashboardController.obterResumo); // Retorna os números gerais do sistema (exige login)

module.exports = router; // Exporta as rotas para o app.js
