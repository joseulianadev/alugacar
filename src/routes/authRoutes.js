const express = require('express');
const auth = require('../controllers/authController');
const { somenteVisitante } = require('../middlewares/auth');

const router = express.Router();

router.get('/login', somenteVisitante, auth.loginForm);
router.post('/login', somenteVisitante, auth.login);
router.post('/logout', auth.logout);

router.get('/registrar/cliente', somenteVisitante, auth.registrarClienteForm);
router.post('/registrar/cliente', somenteVisitante, auth.registrarCliente);
router.get('/registrar/agente', somenteVisitante, auth.registrarAgenteForm);
router.post('/registrar/agente', somenteVisitante, auth.registrarAgente);

module.exports = router;
