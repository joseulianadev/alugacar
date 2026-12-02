// Middlewares de AUTENTICAÇÃO (quem é você?) e AUTORIZAÇÃO (o que você pode fazer?).
//
// Como funciona o login com JWT:
// 1. A pessoa faz login -> o servidor confere a senha e cria um TOKEN JWT assinado.
// 2. O token é enviado ao navegador dentro de um COOKIE httpOnly.
// 3. Em toda requisição o navegador manda o cookie de volta automaticamente.
// 4. O middleware carregarUsuario lê o token, confere a assinatura e descobre quem é o usuário.
//
// O JWT tem 3 partes: header.payload.assinatura
// - payload = dados do usuário (id, nome, perfil). NÃO é criptografado, só codificado em Base64,
//   por isso nunca colocamos a senha nele.
// - assinatura = feita com o JWT_SECRET. Se alguém alterar o payload, a assinatura não bate
//   e jwt.verify() rejeita o token.
const jwt = require('jsonwebtoken');

const UM_DIA_MS = 24 * 60 * 60 * 1000;

// Cria o token com os dados que precisamos em todas as páginas.
function gerarToken({ usuario, nome, tipoAgente }) {
  const payload = {
    id: usuario._id.toString(),
    nome,
    perfil: usuario.perfil,
    clienteId: usuario.cliente ? usuario.cliente.toString() : null,
    agenteId: usuario.agente ? usuario.agente.toString() : null,
    tipoAgente: tipoAgente || null,
  };
  return jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '1d' });
}

// Grava o token no cookie.
// httpOnly: o JavaScript da página NÃO consegue ler o cookie (protege contra roubo via XSS).
// sameSite 'lax': o cookie não é enviado em requisições de outros sites (ajuda contra CSRF).
function enviarCookieToken(res, token) {
  res.cookie('token', token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production', // só HTTPS em produção
    maxAge: UM_DIA_MS,
  });
}

// Roda em TODAS as requisições: se houver token válido, coloca o usuário em req.usuario
// e em res.locals.usuario (res.locals fica disponível automaticamente nas views EJS).
function carregarUsuario(req, res, next) {
  req.usuario = null;
  res.locals.usuario = null;
  res.locals.msg = req.query.msg || null; // mensagens de sucesso via ?msg=

  const token = req.cookies.token;
  if (token) {
    try {
      const dados = jwt.verify(token, process.env.JWT_SECRET);
      req.usuario = dados;
      res.locals.usuario = dados;
    } catch (erro) {
      // Token expirado ou adulterado: apagamos o cookie.
      res.clearCookie('token');
    }
  }
  next();
}

// REGRA: apenas usuários cadastrados (logados) usam o sistema.
function exigirLogin(req, res, next) {
  if (!req.usuario) return res.redirect('/login');
  next();
}

// Autorização por perfil. Ex.: exigirPerfil('agente')
function exigirPerfil(...perfis) {
  return (req, res, next) => {
    if (!req.usuario) return res.redirect('/login');
    if (!perfis.includes(req.usuario.perfil)) {
      return res.status(403).render('erro', {
        titulo: 'Acesso negado',
        mensagem: 'Seu perfil não tem permissão para acessar esta página.',
      });
    }
    next();
  };
}

// Para páginas de login/cadastro: quem já está logado vai para o início.
function somenteVisitante(req, res, next) {
  if (req.usuario) return res.redirect('/');
  next();
}

module.exports = {
  gerarToken,
  enviarCookieToken,
  carregarUsuario,
  exigirLogin,
  exigirPerfil,
  somenteVisitante,
};
