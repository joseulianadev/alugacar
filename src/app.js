// Configuração do Express (o "coração" da aplicação web).
// Fica separado do server.js para poder ser reutilizado (ex.: em testes).
const path = require('path');
const express = require('express');
const cookieParser = require('cookie-parser');

const { carregarUsuario } = require('./middlewares/auth');
const rotas = require('./routes');
const formatos = require('./utils/formatos');
const Pedido = require('./models/Pedido');

const app = express();

// VIEW: usamos EJS para gerar o HTML no servidor.
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Middlewares globais (rodam em todas as requisições, nesta ordem):
app.use(express.urlencoded({ extended: true })); // lê dados de formulários (req.body)
app.use(cookieParser()); // lê cookies (req.cookies) -> é aqui que vem o token JWT
app.use(express.static(path.join(__dirname, '..', 'public'))); // CSS e arquivos estáticos
app.use(carregarUsuario); // descobre quem está logado pelo JWT

// Funções disponíveis em todas as views.
Object.assign(app.locals, formatos, { rotuloStatus: Pedido.ROTULOS });

// Rotas (o "caminho" de cada URL até o controller certo).
app.use(rotas);

// 404 - nenhuma rota respondeu.
app.use((req, res) => {
  res.status(404).render('erro', { titulo: 'Página não encontrada', mensagem: 'O endereço acessado não existe.' });
});

// Tratador de erros. No Express 5, erros lançados em funções async chegam aqui sozinhos.
app.use((erro, req, res, next) => {
  if (erro.name === 'CastError') {
    // id inválido na URL (ex.: /pedidos/abc)
    return res.status(404).render('erro', { titulo: 'Não encontrado', mensagem: 'Registro não encontrado.' });
  }
  if (erro.name === 'ErroNegocio') {
    return res.status(erro.status).render('erro', { titulo: 'Operação não permitida', mensagem: erro.message });
  }
  console.error(erro);
  res.status(500).render('erro', { titulo: 'Erro interno', mensagem: 'Ocorreu um erro inesperado.' });
});

module.exports = app;
