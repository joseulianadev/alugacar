const express = require('express');
const automoveis = require('../controllers/automovelController');
const { exigirPerfil } = require('../middlewares/auth');

const router = express.Router();
const soAgente = exigirPerfil('agente');

router.get('/', automoveis.listar);
router.get('/novo', soAgente, automoveis.novoForm);
router.post('/', soAgente, automoveis.criar);
router.get('/:id/editar', soAgente, automoveis.editarForm);
router.post('/:id/editar', soAgente, automoveis.atualizar);
router.post('/:id/excluir', soAgente, automoveis.excluir);

module.exports = router;
