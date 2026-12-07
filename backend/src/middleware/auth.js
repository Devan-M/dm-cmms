const jwt = require('jsonwebtoken'); // Importa a biblioteca que lê e valida tokens JWT

// Middleware que verifica se o usuário está logado antes de acessar a rota
const authMiddleware = (req, res, next) => {
  try { // Tenta validar o token
    const authHeader = req.headers.authorization; // Pega o cabeçalho Authorization da requisição

    if (!authHeader) { // Se não veio nenhum token:
      return res.status(401).json({ // Retorna erro 401 (Não autorizado)
        sucesso: false, // Indica falha
        mensagem: 'Token de autenticação não fornecido' // Mensagem de erro
      });
    }

    const partes = authHeader.split(' '); // Separa o texto pelo espaço: ["Bearer", "token..."]

    if (partes.length !== 2 || partes[0] !== 'Bearer') { // Confere se veio exatamente no formato "Bearer <token>"
      return res.status(401).json({ // Se estiver fora do padrão, retorna erro 401
        sucesso: false, // Indica falha
        mensagem: 'Token mal formatado. Formato esperado: Bearer <token>' // Explica o formato esperado
      });
    }

    const token = partes[1]; // Pega só a parte do token
    const secret = process.env.JWT_SECRET || 'dm_cmms_jwt_secret_key_2026'; // Pega a chave secreta usada para assinar o token

    const decoded = jwt.verify(token, secret); // Valida o token e extrai os dados do usuário
    req.usuario = decoded; // Salva os dados do usuário na requisição para as próximas funções usarem

    return next(); // Tudo certo: libera a requisição para continuar
  } catch (erro) { // Se o token for inválido ou tiver expirado:
    return res.status(401).json({ // Retorna erro 401
      sucesso: false, // Indica falha
      mensagem: 'Token inválido ou expirado' // Mensagem de erro
    });
  }
};

module.exports = authMiddleware; // Exporta o middleware para uso nas rotas
