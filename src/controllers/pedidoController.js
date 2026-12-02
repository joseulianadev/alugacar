// Controller de Pedidos de aluguel + Avaliação financeira.
const Pedido = require('../models/Pedido');
const Automovel = require('../models/Automovel');
const ContratoCredito = require('../models/ContratoCredito');
const { ErroNegocio, mensagemErro } = require('../utils/erros');

const { STATUS } = Pedido;

// Busca o pedido e confere a PERMISSÃO:
// REGRA: cliente só acessa os próprios pedidos. Agente acessa todos (precisa avaliar).
async function buscarPedidoPermitido(req, id) {
  const pedido = await Pedido.findById(id);
  if (!pedido) throw new ErroNegocio('Pedido não encontrado.', 404);
  if (req.usuario.perfil === 'cliente' && pedido.cliente.toString() !== req.usuario.clienteId) {
    throw new ErroNegocio('Você só pode acessar os seus próprios pedidos.', 403);
  }
  return pedido;
}

// Cliente só acessa os próprios pedidos (para editar/cancelar/confirmar).
async function buscarPedidoDoCliente(req, id) {
  if (req.usuario.perfil !== 'cliente') throw new ErroNegocio('Apenas o cliente dono do pedido pode fazer isso.', 403);
  return buscarPedidoPermitido(req, id);
}

function lerPeriodo(body) {
  return { automovel: body.automovel || undefined, dataInicio: body.dataInicio || undefined, dataFim: body.dataFim || undefined };
}

// GET /pedidos
// - Cliente: vê só os dele.
// - Agente: vê todos, por padrão os PENDENTES (em análise). Pode filtrar por status.
exports.listar = async (req, res) => {
  let filtro = {};
  let statusFiltro = '';
  if (req.usuario.perfil === 'cliente') {
    filtro.cliente = req.usuario.clienteId;
  } else {
    statusFiltro = req.query.status === undefined ? STATUS.EM_ANALISE : req.query.status;
    if (statusFiltro && Object.values(STATUS).includes(statusFiltro)) filtro.status = statusFiltro;
  }
  const pedidos = await Pedido.find(filtro)
    .populate('cliente', 'nome cpf')
    .populate('automovel', 'marca modelo placa')
    .sort({ createdAt: -1 });
  res.render('pedidos/lista', { titulo: 'Pedidos de aluguel', pedidos, statusFiltro });
};

// GET /pedidos/novo (cliente)
exports.novoForm = async (req, res) => {
  const automoveis = await Automovel.find().sort({ marca: 1 });
  // ?automovel=ID vem do botão "Alugar" da lista de automóveis (já deixa o carro selecionado).
  res.render('pedidos/form', { titulo: 'Novo pedido', dados: { automovel: req.query.automovel }, automoveis });
};

// POST /pedidos (cliente)
exports.criar = async (req, res) => {
  try {
    // O cliente vem do TOKEN, nunca do formulário: assim ninguém cria pedido em nome de outro.
    const pedido = new Pedido({ ...lerPeriodo(req.body), cliente: req.usuario.clienteId });
    pedido.historico.push({ status: STATUS.EM_ANALISE, descricao: 'Pedido criado pelo cliente.' });
    await pedido.save();
    res.redirect(`/pedidos/${pedido._id}?msg=Pedido criado e enviado para análise.`);
  } catch (erro) {
    const automoveis = await Automovel.find().sort({ marca: 1 });
    res.status(400).render('pedidos/form', { titulo: 'Novo pedido', erro: mensagemErro(erro), dados: req.body, automoveis });
  }
};

// GET /pedidos/:id
exports.detalhe = async (req, res) => {
  await buscarPedidoPermitido(req, req.params.id);
  const pedido = await Pedido.findById(req.params.id)
    .populate('cliente')
    .populate({ path: 'automovel', populate: { path: 'proprietario' } })
    .populate('agente')
    .populate('avaliacao.agente');
  const contrato = await ContratoCredito.findOne({ pedido: pedido._id }).populate('banco');
  res.render('pedidos/detalhe', { titulo: 'Pedido', pedido, contrato });
};

// GET /pedidos/:id/editar (cliente)
exports.editarForm = async (req, res) => {
  const pedido = await buscarPedidoDoCliente(req, req.params.id);
  if (!pedido.podeSerEditado()) throw new ErroNegocio('Só é possível editar pedidos em análise.');
  const automoveis = await Automovel.find().sort({ marca: 1 });
  res.render('pedidos/form', { titulo: 'Editar pedido', dados: pedido, automoveis });
};

// POST /pedidos/:id/editar (cliente)
exports.atualizar = async (req, res) => {
  const pedido = await buscarPedidoDoCliente(req, req.params.id);
  if (!pedido.podeSerEditado()) throw new ErroNegocio('Só é possível editar pedidos em análise.');
  try {
    pedido.set(lerPeriodo(req.body));
    await pedido.save();
    res.redirect(`/pedidos/${pedido._id}?msg=Pedido atualizado.`);
  } catch (erro) {
    const automoveis = await Automovel.find().sort({ marca: 1 });
    res.status(400).render('pedidos/form', {
      titulo: 'Editar pedido',
      erro: mensagemErro(erro),
      dados: { ...req.body, _id: pedido._id },
      automoveis,
    });
  }
};

// POST /pedidos/:id/cancelar (cliente)
exports.cancelar = async (req, res) => {
  const pedido = await buscarPedidoDoCliente(req, req.params.id);
  if (!pedido.podeSerCancelado()) throw new ErroNegocio('Este pedido não pode mais ser cancelado.');
  pedido.mudarStatus(STATUS.CANCELADO, 'Pedido cancelado pelo cliente.');
  await pedido.save();
  // Se havia contrato de crédito, ele também é cancelado.
  await ContratoCredito.updateOne({ pedido: pedido._id }, { situacao: 'CANCELADO' });
  res.redirect(`/pedidos/${pedido._id}?msg=Pedido cancelado.`);
};

// POST /pedidos/:id/confirmar (cliente) - APROVADO -> CONTRATO EM EXECUÇÃO
exports.confirmar = async (req, res) => {
  const pedido = await buscarPedidoDoCliente(req, req.params.id);
  if (!pedido.podeEntrarEmExecucao()) throw new ErroNegocio('Só pedidos aprovados podem ser confirmados.');
  pedido.mudarStatus(STATUS.CONTRATO_EM_EXECUCAO, 'Cliente confirmou o pedido aprovado. Contrato em execução.');
  await pedido.save();
  res.redirect(`/pedidos/${pedido._id}?msg=Contrato em execução!`);
};

// POST /pedidos/:id/avaliar (SOMENTE AGENTE - garantido pela rota com exigirPerfil('agente'))
exports.avaliar = async (req, res) => {
  const pedido = await Pedido.findById(req.params.id);
  if (!pedido) throw new ErroNegocio('Pedido não encontrado.', 404);

  // REGRA: pedido cancelado (ou já avaliado) não pode ser aprovado.
  if (!pedido.podeSerAvaliado()) throw new ErroNegocio('Este pedido não está mais em análise.');

  const parecer = req.body.parecer;
  const observacao = String(req.body.observacao || '').trim();
  if (!['APROVADO', 'REPROVADO'].includes(parecer)) throw new ErroNegocio('Escolha o parecer: aprovado ou reprovado.');
  if (!observacao) throw new ErroNegocio('Escreva uma observação/justificativa para a avaliação.');

  // REGRA: a avaliação registra QUAL agente a fez (vem do token, não do formulário).
  pedido.agente = req.usuario.agenteId;
  pedido.avaliacao = { agente: req.usuario.agenteId, data: new Date(), parecer, observacao };
  pedido.mudarStatus(
    parecer === 'APROVADO' ? STATUS.APROVADO : STATUS.REPROVADO,
    `Avaliado por ${req.usuario.nome}: ${observacao}`
  );
  await pedido.save();
  res.redirect(`/pedidos/${pedido._id}?msg=Avaliação registrada.`);
};
