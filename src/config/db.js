// Conexão com o MongoDB usando o Mongoose.
// A URL do banco vem do arquivo .env (variável MONGODB_URI),
// assim não deixamos senha de banco escrita no código.
const mongoose = require('mongoose');

async function conectarBanco() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('MONGODB_URI não definida. Crie o arquivo .env (veja .env.example).');
  }
  await mongoose.connect(uri);
  console.log('MongoDB conectado:', mongoose.connection.name);
}

module.exports = conectarBanco;
