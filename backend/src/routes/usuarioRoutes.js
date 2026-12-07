const express = require('express'); // Importa o Express
const router = express.Router(); // Cria um agrupador de rotas
const usuarioController = require('../controllers/usuarioController'); // Importa as funções de usuário
const authMiddleware = require('../middleware/auth'); // Importa a verificação de login (JWT)
const requireAdmin = require('../middleware/requireAdmin'); // Importa a verificação de administrador

// Rotas públicas (não precisam de login)
router.post('/', usuarioController.criarUsuario); // Cria uma nova conta (sempre como técnico)
router.post('/auth/login', usuarioController.autenticar); // Faz login e devolve o token JWT

// Rotas protegidas por JWT (qualquer usuário logado)
router.get('/me', authMiddleware, usuarioController.obterPerfil); // Busca os dados do próprio usuário
router.put('/me', authMiddleware, usuarioController.atualizarPerfil); // Atualiza dados e senha do próprio usuário

// Rotas administrativas (exigem login + perfil admin)
router.post('/admin', authMiddleware, requireAdmin, usuarioController.criarUsuarioAdmin); // Cadastra usuário com perfil definido pelo admin
router.get('/', authMiddleware, requireAdmin, usuarioController.listarUsuarios); // Lista todos os usuários
router.get('/:id', authMiddleware, requireAdmin, usuarioController.obterUsuario); // Busca um usuário pelo ID
router.put('/:id', authMiddleware, requireAdmin, usuarioController.atualizarUsuario); // Edita um usuário pelo ID
router.patch('/:id/status', authMiddleware, requireAdmin, usuarioController.alternarStatusUsuario); // Ativa ou desativa um usuário
router.delete('/:id', authMiddleware, requireAdmin, usuarioController.deletarUsuario); // Remove um usuário

module.exports = router; // Exporta as rotas para o app.js
