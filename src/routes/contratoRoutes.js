const express = require('express');
const contratos = require('../controllers/contratoController');
const { exigirPerfil } = require('../middlewares/auth');

const router = express.Router();
// O controller ainda confere se o agente é do tipo BANCO.
const soAgente = exigirPerfil('agente');

router.get('/', contratos.listar);
router.get('/novo', soAgente, contratos.novoForm);
router.post('/', soAgente, contratos.criar);
router.get('/:id/editar', soAgente, contratos.editarForm);
router.post('/:id/editar', soAgente, contratos.atualizar);
router.post('/:id/excluir', soAgente, contratos.excluir);

module.exports = router;
