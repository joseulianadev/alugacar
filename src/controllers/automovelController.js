// Controller de Automóveis (CRUD).
// - Todos os usuários logados consultam (o cliente precisa escolher um carro no pedido).
// - Agentes (empresas/bancos) cadastram, editam e excluem.
const mongoose = require('mongoose');
const Automovel = require('../models/Automovel');
const Cliente = require('../models/Cliente');
const Agente = require('../models/Agente');
const Pedido = require('../models/Pedido');
const { ErroNegocio, mensagemErro } = require('../utils/erros');

// O <select> de proprietário envia algo como "Cliente:665f..." ou "Agente:665f...".
// Aqui descobrimos em qual coleção está e qual é o tipo (CLIENTE, EMPRESA ou BANCO).
async function montarProprietario(valor) {
  const [modelo, id] = String(valor || '').split(':');
  if (!mongoose.isValidObjectId(id)) throw new ErroNegocio('Selecione o proprietário do automóvel.');

  if (modelo === 'Cliente') {
    const cliente = await Cliente.findById(id);
    if (!cliente) throw new ErroNegocio('Proprietário não encontrado.');
    return { proprietarioModelo: 'Cliente', proprietario: cliente._id, proprietarioTipo: 'CLIENTE' };
  }
  if (modelo === 'Agente') {
    const agente = await Agente.findById(id);
    if (!agente) throw new ErroNegocio('Proprietário não encontrado.');
    return { proprietarioModelo: 'Agente', proprietario: agente._id, proprietarioTipo: agente.tipo };
  }
  throw new ErroNegocio('Selecione o proprietário do automóvel.');
}

function lerDados(body) {
  return { marca: body.marca, modelo: body.modelo, ano: body.ano, placa: body.placa, matricula: body.matricula };
}

// Listas para montar o <select> de proprietários.
async function opcoesProprietario() {
  const [clientes, agentes] = await Promise.all([
    Cliente.find().select('nome').sort({ nome: 1 }),
    Agente.find().select('nome tipo').sort({ nome: 1 }),
  ]);
  return { clientes, agentes };
}

// GET /automoveis
exports.listar = async (req, res) => {
  const automoveis = await Automovel.find().populate('proprietario').sort({ marca: 1, modelo: 1 });
  res.render('automoveis/lista', { titulo: 'Automóveis', automoveis });
};

// GET /automoveis/novo
exports.novoForm = async (req, res) => {
  res.render('automoveis/form', { titulo: 'Novo automóvel', dados: {}, ...(await opcoesProprietario()) });
};

// POST /automoveis
exports.criar = async (req, res) => {
  try {
    const proprietario = await montarProprietario(req.body.proprietario);
    await Automovel.create({ ...lerDados(req.body), ...proprietario });
    res.redirect('/automoveis?msg=Automóvel cadastrado.');
  } catch (erro) {
    res.status(400).render('automoveis/form', {
      titulo: 'Novo automóvel',
      erro: mensagemErro(erro),
      dados: req.body,
      ...(await opcoesProprietario()),
    });
  }
};

// GET /automoveis/:id/editar
exports.editarForm = async (req, res) => {
  const automovel = await Automovel.findById(req.params.id);
  if (!automovel) throw new ErroNegocio('Automóvel não encontrado.', 404);
  const dados = automovel.toObject();
  dados.proprietario = `${automovel.proprietarioModelo}:${automovel.proprietario}`;
  res.render('automoveis/form', { titulo: 'Editar automóvel', dados, ...(await opcoesProprietario()) });
};

// POST /automoveis/:id/editar
exports.atualizar = async (req, res) => {
  const automovel = await Automovel.findById(req.params.id);
  if (!automovel) throw new ErroNegocio('Automóvel não encontrado.', 404);
  try {
    automovel.set({ ...lerDados(req.body), ...(await montarProprietario(req.body.proprietario)) });
    await automovel.save();
    res.redirect('/automoveis?msg=Automóvel atualizado.');
  } catch (erro) {
    res.status(400).render('automoveis/form', {
      titulo: 'Editar automóvel',
      erro: mensagemErro(erro),
      dados: { ...req.body, _id: automovel._id },
      ...(await opcoesProprietario()),
    });
  }
};

// POST /automoveis/:id/excluir
exports.excluir = async (req, res) => {
  const { STATUS } = Pedido;
  const emUso = await Pedido.exists({
    automovel: req.params.id,
    status: { $in: [STATUS.EM_ANALISE, STATUS.APROVADO, STATUS.CONTRATO_EM_EXECUCAO] },
  });
  if (emUso) throw new ErroNegocio('Este automóvel está em pedidos ativos e não pode ser excluído.');
  if (await Pedido.exists({ automovel: req.params.id })) {
    throw new ErroNegocio('Este automóvel aparece no histórico de pedidos e não pode ser excluído.');
  }
  await Automovel.deleteOne({ _id: req.params.id });
  res.redirect('/automoveis?msg=Automóvel excluído.');
};
