const { Router } = require('express');
const requiereToken = require('../middleware/autenticacion');
const controlador = require('../controllers/reporteController');

const router = Router();

router.get('/personas', requiereToken, controlador.personas);

module.exports = router;
