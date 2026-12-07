// Middleware que bloqueia quem não é administrador
const requireAdmin = (req, res, next) => {
  if (!req.usuario || req.usuario.perfil !== 'admin') { // Verifica se o usuário existe e se é admin
    return res.status(403).json({ // Retorna erro 403 (Acesso negado)
      sucesso: false, // Indica que a ação falhou
      mensagem: 'Acesso negado. Apenas administradores podem realizar esta ação.' // Mensagem explicando o motivo
    });
  }

  return next(); // Se for admin, deixa a requisição continuar
};

module.exports = requireAdmin; // Exporta o middleware para usar nas rotas
