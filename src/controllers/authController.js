// Controller de autenticação: login, logout e cadastro (cliente ou agente).
const Usuario = require('../models/Usuario');
const Cliente = require('../models/Cliente');
const Agente = require('../models/Agente');
const { gerarToken, enviarCookieToken } = require('../middlewares/auth');
const { mensagemErro } = require('../utils/erros');
const { lerDadosCliente, lerDadosAgente } = require('../utils/formulario');

// GET /login
exports.loginForm = (req, res) => {
  res.render('auth/login', { titulo: 'Entrar' });
};

// POST /login
exports.login = async (req, res) => {
  const email = String(req.body.email || '').toLowerCase().trim();
  const senha = String(req.body.senha || '');

  // populate troca o id pelo documento inteiro (precisamos do nome e do tipo do agente).
  const usuario = await Usuario.findOne({ email }).populate('cliente').populate('agente');

  // Mesma mensagem para e-mail ou senha errados: não revelamos qual dos dois falhou.
  if (!usuario || !(await usuario.conferirSenha(senha))) {
    return res.status(401).render('auth/login', { titulo: 'Entrar', erro: 'E-mail ou senha inválidos.', email });
  }

  const perfilDados = usuario.perfil === 'cliente' ? usuario.cliente : usuario.agente;
  if (!perfilDados) {
    return res.status(401).render('auth/login', { titulo: 'Entrar', erro: 'Cadastro incompleto.', email });
  }

  // Voltamos os campos para ids antes de gerar o token.
  usuario.depopulate();
  const token = gerarToken({ usuario, nome: perfilDados.nome, tipoAgente: perfilDados.tipo });
  enviarCookieToken(res, token);
  res.redirect('/');
};

// POST /logout - basta apagar o cookie: sem token, o usuário não está mais logado.
exports.logout = (req, res) => {
  res.clearCookie('token');
  res.redirect('/login?msg=Você saiu do sistema.');
};

// Validações comuns de e-mail/senha no cadastro.
async function validarAcesso(email, senha) {
  if (!email) return 'Informe o e-mail.';
  if (senha.length < 6) return 'A senha deve ter pelo menos 6 caracteres.';
  if (await Usuario.exists({ email })) return 'Este e-mail já está cadastrado.';
  return null;
}

// GET /registrar/cliente
exports.registrarClienteForm = (req, res) => {
  res.render('auth/registrar-cliente', { titulo: 'Cadastro de cliente', dados: {} });
};

// POST /registrar/cliente - cria o Cliente e o Usuario de login dele.
exports.registrarCliente = async (req, res) => {
  const email = String(req.body.email || '').toLowerCase().trim();
  const senha = String(req.body.senha || '');
  const renderErro = (erro) =>
    res.status(400).render('auth/registrar-cliente', { titulo: 'Cadastro de cliente', erro, dados: req.body });

  const problema = await validarAcesso(email, senha);
  if (problema) return renderErro(problema);

  let cliente;
  try {
    cliente = await Cliente.create(lerDadosCliente(req.body));
    const usuario = await Usuario.create({ email, senha, perfil: 'cliente', cliente: cliente._id });
    enviarCookieToken(res, gerarToken({ usuario, nome: cliente.nome }));
    res.redirect('/?msg=Cadastro realizado com sucesso!');
  } catch (erro) {
    // Se o usuário falhar, desfazemos o cliente para não ficar "órfão".
    if (cliente) await Cliente.deleteOne({ _id: cliente._id });
    renderErro(mensagemErro(erro));
  }
};

// GET /registrar/agente
exports.registrarAgenteForm = (req, res) => {
  res.render('auth/registrar-agente', { titulo: 'Cadastro de agente', dados: {} });
};

// POST /registrar/agente
exports.registrarAgente = async (req, res) => {
  const email = String(req.body.email || '').toLowerCase().trim();
  const senha = String(req.body.senha || '');
  const renderErro = (erro) =>
    res.status(400).render('auth/registrar-agente', { titulo: 'Cadastro de agente', erro, dados: req.body });

  const problema = await validarAcesso(email, senha);
  if (problema) return renderErro(problema);

  let agente;
  try {
    agente = await Agente.create(lerDadosAgente(req.body));
    const usuario = await Usuario.create({ email, senha, perfil: 'agente', agente: agente._id });
    enviarCookieToken(res, gerarToken({ usuario, nome: agente.nome, tipoAgente: agente.tipo }));
    res.redirect('/?msg=Cadastro realizado com sucesso!');
  } catch (erro) {
    if (agente) await Agente.deleteOne({ _id: agente._id });
    renderErro(mensagemErro(erro));
  }
};
