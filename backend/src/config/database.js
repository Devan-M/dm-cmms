const mongoose = require('mongoose'); // Importa a biblioteca que conecta ao MongoDB

// Função que conecta o sistema ao banco de dados
const conectarBanco = async () => {
  try { // Tenta executar a conexão
    const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/dm-cmms'; // Pega o endereço do banco (ou usa o local)
    await mongoose.connect(uri, { family: 4 }); // Conecta ao MongoDB usando IPv4
    console.log(' Conectado ao MongoDB com sucesso!'); // Mostra mensagem de sucesso no terminal
  } catch (erro) { // Se der erro na conexão:
    console.error(' Erro ao conectar ao MongoDB:', erro.message); // Mostra o erro no terminal
    process.exit(1); // Encerra o servidor porque não dá para funcionar sem banco
  }
};

module.exports = conectarBanco; // Exporta a função para ser usada no server.js
