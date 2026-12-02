// Ponto de entrada: carrega o .env, conecta no MongoDB e sobe o servidor.
require('dotenv').config({ quiet: true });

const app = require('./src/app');
const conectarBanco = require('./src/config/db');

const PORTA = process.env.PORT || 3000;

async function iniciar() {
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET não definida no .env');
  }
  await conectarBanco();
  app.listen(PORTA, () => {
    console.log(`Servidor rodando em http://localhost:${PORTA}`);
  });
}

iniciar().catch((erro) => {
  console.error('Falha ao iniciar:', erro.message);
  process.exit(1);
});
