// Controller de Agentes (CRUD).
// - Qualquer usuário logado pode listar/consultar agentes.
// - Um agente edita e exclui apenas o próprio cadastro (o "criar" é /registrar/agente).
const Agente = require('../models/Agente');
const Usuario = require('../models/Usuario');
const Pedido = require('../models/Pedido');
const Automovel = require('../models/Automovel');
const ContratoCredito = require('../models/ContratoCredito');
const { ErroNegocio, mensagemErro } = require('../utils/erros');
const { lerDadosAgente } = require('../utils/formulario');
const { gerarToken, enviarCookieToken } = require('../middlewares/auth');

function ehOProprioAgente(req, id) {
  return req.usuario.perfil === 'agente' && req.usuario.agenteId === id;
}

async function buscarOu404(id) {
  const agente = await Agente.findById(id);
  if (!agente) throw new ErroNegocio('Agente não encontrado.', 404);
  return agente;
}

// GET /agentes?tipo=BANCO
exports.listar = async (req, res) => {
  const tipo = ['EMPRESA', 'BANCO'].includes(req.query.tipo) ? req.query.tipo : '';
  const agentes = await Agente.find(tipo ? { tipo } : {}).sort({ nome: 1 });
  res.render('agentes/lista', { titulo: 'Agentes', agentes, tipo });
};

// GET /agentes/:id
exports.detalhe = async (req, res) => {
  const agente = await buscarOu404(req.params.id);
  const conta = await Usuario.findOne({ agente: agente._id }).select('email');
  const totalAvaliacoes = await Pedido.countDocuments({ agente: agente._id });
  res.render('agentes/detalhe', { titulo: agente.nome, agente, email: conta?.email, totalAvaliacoes });
};

// GET /agentes/:id/editar
exports.editarForm = async (req, res) => {
  if (!ehOProprioAgente(req, req.params.id)) throw new ErroNegocio('Você só pode editar o seu próprio cadastro.', 403);
  const agente = await buscarOu404(req.params.id);
  res.render('agentes/editar', { titulo: 'Editar cadastro', dados: agente });
};

// POST /agentes/:id/editar
exports.atualizar = async (req, res) => {
  if (!ehOProprioAgente(req, req.params.id)) throw new ErroNegocio('Você só pode editar o seu próprio cadastro.', 403);
  const agente = await buscarOu404(req.params.id);
  const tipoAntigo = agente.tipo;
  try {
    agente.set(lerDadosAgente(req.body));
    // Um banco com contratos não pode virar empresa (quebraria a regra do contrato).
    if (tipoAntigo === 'BANCO' && agente.tipo !== 'BANCO' && (await ContratoCredito.exists({ banco: agente._id }))) {
      throw new ErroNegocio('Este banco possui contratos de crédito e não pode mudar de tipo.');
    }
    await agente.save();
    // Nome/tipo estão dentro do token, então geramos um novo token atualizado.
    const usuario = await Usuario.findOne({ agente: agente._id });
    enviarCookieToken(res, gerarToken({ usuario, nome: agente.nome, tipoAgente: agente.tipo }));
    res.redirect(`/agentes/${agente._id}?msg=Cadastro atualizado.`);
  } catch (erro) {
    res.status(400).render('agentes/editar', {
      titulo: 'Editar cadastro',
      erro: mensagemErro(erro),
      dados: { ...req.body, _id: agente._id },
    });
  }
};

// POST /agentes/:id/excluir
exports.excluir = async (req, res) => {
  const { id } = req.params;
  if (!ehOProprioAgente(req, id)) throw new ErroNegocio('Você só pode excluir o seu próprio cadastro.', 403);

  // Não apagamos agentes que já fazem parte do histórico (avaliações, contratos, automóveis).
  if (
    (await Pedido.exists({ agente: id })) ||
    (await ContratoCredito.exists({ banco: id })) ||
    (await Automovel.exists({ proprietario: id }))
  ) {
    throw new ErroNegocio('Este agente possui avaliações, contratos ou automóveis vinculados e não pode ser excluído.');
  }

  await Usuario.deleteOne({ agente: id });
  await Agente.deleteOne({ _id: id });
  res.clearCookie('token');
  res.redirect('/login?msg=Sua conta foi excluída.');
};
