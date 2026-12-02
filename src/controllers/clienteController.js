// Controller de Clientes (CRUD).
// - Cliente: consulta, edita e exclui o PRÓPRIO cadastro (o "criar" é o cadastro em /registrar/cliente).
// - Agente: lista e consulta clientes (precisa disso para fazer a análise financeira).
const Cliente = require('../models/Cliente');
const Usuario = require('../models/Usuario');
const Pedido = require('../models/Pedido');
const Automovel = require('../models/Automovel');
const ContratoCredito = require('../models/ContratoCredito');
const { ErroNegocio, mensagemErro, escaparRegex } = require('../utils/erros');
const { lerDadosCliente } = require('../utils/formulario');

// Confere se o usuário logado é o dono deste cadastro de cliente.
function ehOProprioCliente(req, id) {
  return req.usuario.perfil === 'cliente' && req.usuario.clienteId === id;
}

async function buscarOu404(id) {
  const cliente = await Cliente.findById(id);
  if (!cliente) throw new ErroNegocio('Cliente não encontrado.', 404);
  return cliente;
}

// GET /clientes (somente agente) - com busca por nome ou CPF.
exports.listar = async (req, res) => {
  const busca = String(req.query.busca || '').trim();
  let filtro = {};
  if (busca) {
    const somenteNumeros = busca.replace(/\D/g, '');
    filtro = { $or: [{ nome: { $regex: escaparRegex(busca), $options: 'i' } }] };
    if (somenteNumeros) filtro.$or.push({ cpf: somenteNumeros });
  }
  const clientes = await Cliente.find(filtro).sort({ nome: 1 });
  res.render('clientes/lista', { titulo: 'Clientes', clientes, busca });
};

// GET /clientes/:id - agente vê qualquer um; cliente só vê a si mesmo.
exports.detalhe = async (req, res) => {
  const { id } = req.params;
  if (req.usuario.perfil === 'cliente' && !ehOProprioCliente(req, id)) {
    throw new ErroNegocio('Você só pode ver o seu próprio cadastro.', 403);
  }
  const cliente = await buscarOu404(id);
  const conta = await Usuario.findOne({ cliente: id }).select('email');
  const pedidos = await Pedido.find({ cliente: id }).populate('automovel').sort({ createdAt: -1 });
  res.render('clientes/detalhe', { titulo: cliente.nome, cliente, email: conta?.email, pedidos });
};

// GET /clientes/:id/editar
exports.editarForm = async (req, res) => {
  if (!ehOProprioCliente(req, req.params.id)) throw new ErroNegocio('Você só pode editar o seu próprio cadastro.', 403);
  const cliente = await buscarOu404(req.params.id);
  res.render('clientes/editar', { titulo: 'Editar cadastro', dados: cliente });
};

// POST /clientes/:id/editar
exports.atualizar = async (req, res) => {
  if (!ehOProprioCliente(req, req.params.id)) throw new ErroNegocio('Você só pode editar o seu próprio cadastro.', 403);
  const cliente = await buscarOu404(req.params.id);
  try {
    // Carregar, alterar e chamar save() garante que TODAS as validações do Model rodem
    // (inclusive a regra de no máximo 3 empregos).
    cliente.set(lerDadosCliente(req.body));
    await cliente.save();
    res.redirect(`/clientes/${cliente._id}?msg=Cadastro atualizado.`);
  } catch (erro) {
    res.status(400).render('clientes/editar', {
      titulo: 'Editar cadastro',
      erro: mensagemErro(erro),
      dados: { ...req.body, _id: cliente._id },
    });
  }
};

// POST /clientes/:id/excluir - o cliente exclui a própria conta.
exports.excluir = async (req, res) => {
  const { id } = req.params;
  if (!ehOProprioCliente(req, id)) throw new ErroNegocio('Você só pode excluir o seu próprio cadastro.', 403);

  const { STATUS } = Pedido;
  const ativos = await Pedido.countDocuments({
    cliente: id,
    status: { $in: [STATUS.EM_ANALISE, STATUS.APROVADO, STATUS.CONTRATO_EM_EXECUCAO] },
  });
  if (ativos > 0) throw new ErroNegocio('Cancele ou finalize seus pedidos ativos antes de excluir a conta.');
  if (await Automovel.exists({ proprietario: id })) {
    throw new ErroNegocio('Você é proprietário de automóveis cadastrados. Transfira-os antes de excluir a conta.');
  }

  // Remove o histórico de pedidos (cancelados/reprovados) e contratos ligados a eles.
  const pedidos = await Pedido.find({ cliente: id }).select('_id');
  await ContratoCredito.deleteMany({ pedido: { $in: pedidos.map((p) => p._id) } });
  await Pedido.deleteMany({ cliente: id });
  await Usuario.deleteOne({ cliente: id });
  await Cliente.deleteOne({ _id: id });

  res.clearCookie('token');
  res.redirect('/login?msg=Sua conta foi excluída.');
};
