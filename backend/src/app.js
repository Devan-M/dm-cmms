const express = require('express'); // Importa o Express para criar a API
const cors = require('cors'); // Importa o CORS para permitir chamadas do frontend

const usuarioRoutes = require('./routes/usuarioRoutes'); // Rotas de usuários
const equipamentoRoutes = require('./routes/equipamentoRoutes'); // Rotas de equipamentos
const ordemRoutes = require('./routes/ordemRoutes'); // Rotas de ordens de serviço
const dashboardRoutes = require('./routes/dashboardRoutes'); // Rotas do painel inicial

const app = express(); // Cria a aplicação Express

app.use(cors()); // Libera o acesso de outros endereços (como o frontend)
app.use(express.json()); // Faz o servidor entender dados enviados em formato JSON

// Registra os caminhos principais da API
app.use('/api/usuarios', usuarioRoutes); // Tudo de /api/usuarios vai para usuarioRoutes
app.use('/api/equipamentos', equipamentoRoutes); // Tudo de /api/equipamentos vai para equipamentoRoutes
app.use('/api/ordens', ordemRoutes); // Tudo de /api/ordens vai para ordemRoutes
app.use('/api/dashboard', dashboardRoutes); // Tudo de /api/dashboard vai para dashboardRoutes

// Rota simples para testar se a API está no ar
app.get('/api/health', (req, res) => {
  res.json({ // Responde com um JSON de status
    status: 'API funcionando', // Informa que está online
    sistema: 'DM-CMMS - Sistema de Gestão de Manutenção', // Nome do sistema
    versao: '2.0.0' // Versão atual
  });
});

module.exports = app; // Exporta o app configurado para o server.js e para os testes
