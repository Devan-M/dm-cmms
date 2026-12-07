const express = require('express');
const router = express.Router();
const usuarioController = require('../controllers/usuarioController');
const authMiddleware = require('../middleware/auth');
const requireAdmin = require('../middleware/requireAdmin');

// Rotas públicas
router.post('/', usuarioController.criarUsuario);
router.post('/auth/login', usuarioController.autenticar);

// Rotas protegidas por JWT (qualquer usuário autenticado)
router.get('/me', authMiddleware, usuarioController.obterPerfil);
router.put('/me', authMiddleware, usuarioController.atualizarPerfil);

// Rotas administrativas (exigem JWT + perfil admin)
router.get('/', authMiddleware, requireAdmin, usuarioController.listarUsuarios);
router.get('/:id', authMiddleware, requireAdmin, usuarioController.obterUsuario);
router.put('/:id', authMiddleware, requireAdmin, usuarioController.atualizarUsuario);
router.patch('/:id/status', authMiddleware, requireAdmin, usuarioController.alternarStatusUsuario);
router.delete('/:id', authMiddleware, requireAdmin, usuarioController.deletarUsuario);

module.exports = router;
