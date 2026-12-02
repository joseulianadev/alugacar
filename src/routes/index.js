// Junta todas as rotas da aplicação.
// Fluxo de uma requisição:  URL -> rota -> middlewares (login/perfil) -> controller -> model -> view
const express = require('express');
const { exigirLogin } = require('../middlewares/auth');
const inicioController = require('../controllers/inicioController');

const router = express.Router();

// Rotas públicas (login e cadastro).
router.use(require('./authRoutes'));

// Daqui para baixo TUDO exige login (regra: apenas usuários cadastrados usam o sistema).
router.use(exigirLogin);

router.get('/', inicioController.inicio);
router.use('/clientes', require('./clienteRoutes'));
router.use('/agentes', require('./agenteRoutes'));
router.use('/automoveis', require('./automovelRoutes'));
router.use('/pedidos', require('./pedidoRoutes'));
router.use('/contratos', require('./contratoRoutes'));

module.exports = router;
