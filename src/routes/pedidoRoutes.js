const express = require('express');
const pedidos = require('../controllers/pedidoController');
const { exigirPerfil } = require('../middlewares/auth');

const router = express.Router();
const soCliente = exigirPerfil('cliente');

router.get('/', pedidos.listar);
router.get('/novo', soCliente, pedidos.novoForm);
router.post('/', soCliente, pedidos.criar);
router.get('/:id', pedidos.detalhe);
router.get('/:id/editar', soCliente, pedidos.editarForm);
router.post('/:id/editar', soCliente, pedidos.atualizar);
router.post('/:id/cancelar', soCliente, pedidos.cancelar);
router.post('/:id/confirmar', soCliente, pedidos.confirmar);

// REGRA: apenas agentes realizam avaliação financeira.
router.post('/:id/avaliar', exigirPerfil('agente'), pedidos.avaliar);

module.exports = router;
