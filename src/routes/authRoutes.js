const { Router } = require('express');
const controlador = require('../controllers/authController');
const requiereToken = require('../middleware/autenticacion');
const { proveedores } = require('../oauth/fabricaEstrategias');

const router = Router();

router.post('/registro', controlador.registro);
router.post('/verificar', controlador.verificar);
router.post('/reenviar-verificacion', controlador.reenviarVerificacion);
router.post('/login', controlador.login);

// /google, /google/callback, /facebook, /facebook/callback
for (const proveedor of proveedores) {
  router.get(`/${proveedor}`, controlador.iniciarOAuth(proveedor));
  router.get(`/${proveedor}/callback`, controlador.callbackOAuth(proveedor));
}

router.post('/oauth/token', controlador.canjearCodigoOAuth);
router.get('/oauth/resultado', controlador.resultadoOAuth);

router.get('/perfil', requiereToken, controlador.perfil);

module.exports = router;
