const express = require('express');
const agentes = require('../controllers/agenteController');
const { exigirPerfil } = require('../middlewares/auth');

const router = express.Router();

router.get('/', agentes.listar);
router.get('/:id', agentes.detalhe);
router.get('/:id/editar', exigirPerfil('agente'), agentes.editarForm);
router.post('/:id/editar', exigirPerfil('agente'), agentes.atualizar);
router.post('/:id/excluir', exigirPerfil('agente'), agentes.excluir);

module.exports = router;
