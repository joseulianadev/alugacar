// Página inicial (painel) - mostra um resumo diferente para cliente e agente.
const Pedido = require('../models/Pedido');
const ContratoCredito = require('../models/ContratoCredito');

exports.inicio = async (req, res) => {
  const { STATUS } = Pedido;

  if (req.usuario.perfil === 'cliente') {
    const meusPedidos = await Pedido.find({ cliente: req.usuario.clienteId })
      .populate('automovel')
      .sort({ createdAt: -1 })
      .limit(5);
    return res.render('inicio', { titulo: 'Início', meusPedidos });
  }

  // Agente: quantos pedidos estão esperando análise.
  const pendentes = await Pedido.countDocuments({ status: STATUS.EM_ANALISE });
  const avaliadosPorMim = await Pedido.countDocuments({ agente: req.usuario.agenteId });
  const meusContratos =
    req.usuario.tipoAgente === 'BANCO' ? await ContratoCredito.countDocuments({ banco: req.usuario.agenteId }) : 0;

  res.render('inicio', { titulo: 'Início', pendentes, avaliadosPorMim, meusContratos });
};
