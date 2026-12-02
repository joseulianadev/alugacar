// Controller de Contratos de Crédito.
// - Só agente do tipo BANCO cria/edita/exclui (e só os próprios contratos).
// - Cliente vê os contratos dos seus pedidos; empresas veem todos (consulta).
const ContratoCredito = require('../models/ContratoCredito');
const Pedido = require('../models/Pedido');
const { ErroNegocio, mensagemErro } = require('../utils/erros');

const { STATUS } = Pedido;

function exigirBanco(req) {
  if (req.usuario.perfil !== 'agente' || req.usuario.tipoAgente !== 'BANCO') {
    throw new ErroNegocio('Somente agentes do tipo BANCO podem conceder contratos de crédito.', 403);
  }
}

async function buscarContratoDoBanco(req, id) {
  exigirBanco(req);
  const contrato = await ContratoCredito.findById(id);
  if (!contrato) throw new ErroNegocio('Contrato não encontrado.', 404);
  if (contrato.banco.toString() !== req.usuario.agenteId) throw new ErroNegocio('Este contrato é de outro banco.', 403);
  return contrato;
}

// Só faz sentido financiar pedido aprovado ou em execução (nunca cancelado/reprovado).
async function buscarPedidoFinanciavel(pedidoId) {
  const pedido = await Pedido.findById(pedidoId).populate('cliente').populate('automovel');
  if (!pedido) throw new ErroNegocio('Pedido não encontrado.', 404);
  if (![STATUS.APROVADO, STATUS.CONTRATO_EM_EXECUCAO].includes(pedido.status)) {
    throw new ErroNegocio('Só é possível criar contrato para pedidos aprovados ou em execução.');
  }
  return pedido;
}

function lerDados(body) {
  return {
    valorFinanciado: body.valorFinanciado,
    prazoMeses: body.prazoMeses,
    taxaJurosMensal: body.taxaJurosMensal || 0,
  };
}

// GET /contratos
exports.listar = async (req, res) => {
  let filtro = {};
  if (req.usuario.perfil === 'cliente') {
    const meusPedidos = await Pedido.find({ cliente: req.usuario.clienteId }).select('_id');
    filtro = { pedido: { $in: meusPedidos.map((p) => p._id) } };
  } else if (req.usuario.tipoAgente === 'BANCO') {
    filtro = { banco: req.usuario.agenteId };
  }
  const contratos = await ContratoCredito.find(filtro)
    .populate('banco', 'nome')
    .populate({ path: 'pedido', populate: [{ path: 'cliente', select: 'nome' }, { path: 'automovel', select: 'marca modelo placa' }] })
    .sort({ createdAt: -1 });
  res.render('contratos/lista', { titulo: 'Contratos de crédito', contratos });
};

// GET /contratos/novo?pedido=ID
exports.novoForm = async (req, res) => {
  exigirBanco(req);
  const pedido = await buscarPedidoFinanciavel(req.query.pedido);
  if (await ContratoCredito.exists({ pedido: pedido._id })) throw new ErroNegocio('Este pedido já possui contrato de crédito.');
  res.render('contratos/form', { titulo: 'Novo contrato de crédito', pedido, dados: {} });
};

// POST /contratos
exports.criar = async (req, res) => {
  exigirBanco(req);
  const pedido = await buscarPedidoFinanciavel(req.body.pedido);
  try {
    await ContratoCredito.create({ ...lerDados(req.body), pedido: pedido._id, banco: req.usuario.agenteId });
    res.redirect(`/pedidos/${pedido._id}?msg=Contrato de crédito concedido.`);
  } catch (erro) {
    res.status(400).render('contratos/form', { titulo: 'Novo contrato de crédito', pedido, dados: req.body, erro: mensagemErro(erro) });
  }
};

// GET /contratos/:id/editar
exports.editarForm = async (req, res) => {
  const contrato = await buscarContratoDoBanco(req, req.params.id);
  const pedido = await Pedido.findById(contrato.pedido).populate('cliente').populate('automovel');
  res.render('contratos/form', { titulo: 'Editar contrato', pedido, dados: contrato });
};

// POST /contratos/:id/editar
exports.atualizar = async (req, res) => {
  const contrato = await buscarContratoDoBanco(req, req.params.id);
  try {
    contrato.set(lerDados(req.body));
    if (['ATIVO', 'QUITADO', 'CANCELADO'].includes(req.body.situacao)) contrato.situacao = req.body.situacao;
    await contrato.save();
    res.redirect(`/pedidos/${contrato.pedido}?msg=Contrato atualizado.`);
  } catch (erro) {
    const pedido = await Pedido.findById(contrato.pedido).populate('cliente').populate('automovel');
    res.status(400).render('contratos/form', {
      titulo: 'Editar contrato',
      pedido,
      dados: { ...req.body, _id: contrato._id },
      erro: mensagemErro(erro),
    });
  }
};

// POST /contratos/:id/excluir
exports.excluir = async (req, res) => {
  const contrato = await buscarContratoDoBanco(req, req.params.id);
  await ContratoCredito.deleteOne({ _id: contrato._id });
  res.redirect(`/pedidos/${contrato.pedido}?msg=Contrato excluído.`);
};
