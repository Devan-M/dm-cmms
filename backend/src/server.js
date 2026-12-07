require('dotenv').config(); // Carrega as variáveis de ambiente do arquivo .env
const app = require('./app'); // Importa a configuração da API
const conectarBanco = require('./config/database'); // Importa a função que conecta no MongoDB

const PORT = process.env.PORT || 3000; // Define a porta do servidor (padrão 3000)

// Primeiro conecta ao banco; só depois liga o servidor
conectarBanco().then(() => {
  app.listen(PORT, () => { // Inicia o servidor na porta definida
    console.log(`🚀 Servidor rodando em http://localhost:${PORT}`); // Mostra o endereço no terminal
    console.log(`📚 Health check: http://localhost:${PORT}/api/health`); // Mostra o link de teste
  });
});

module.exports = app; // Exporta o app
