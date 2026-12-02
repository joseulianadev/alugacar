const express = require('express');
const clientes = require('../controllers/clienteController');
const { exigirPerfil } = require('../middlewares/auth');

const router = express.Router();

// Listar todos os clientes: só agente.
router.get('/', exigirPerfil('agente'), clientes.listar);
// Detalhe/edição/exclusão: o controller confere se é o próprio cliente.
router.get('/:id', clientes.detalhe);
router.get('/:id/editar', exigirPerfil('cliente'), clientes.editarForm);
router.post('/:id/editar', exigirPerfil('cliente'), clientes.atualizar);
router.post('/:id/excluir', exigirPerfil('cliente'), clientes.excluir);

module.exports = router;
