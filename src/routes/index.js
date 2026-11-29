// Rutas de la API. TODAS exigen un JWT válido (venga de correo, Google o Facebook).
const { Router } = require('express');
const requiereToken = require('../middleware/autenticacion');
const usuarios = require('../controllers/usuarioController');
const telefonos = require('../controllers/telefonoController');
const redes = require('../controllers/redSocialController');
const perfiles = require('../controllers/perfilSocialController');

const router = Router();

router.use(requiereToken);

router.get('/usuarios', usuarios.listar);
router.get('/usuarios/:id', usuarios.obtener);
router.post('/usuarios', usuarios.crear);
router.put('/usuarios/:id', usuarios.actualizar);
router.delete('/usuarios/:id', usuarios.eliminar);

router.get('/telefonos', telefonos.listar);
router.get('/telefonos/usuario/:usuarioId', telefonos.listarPorUsuario);
router.post('/telefonos', telefonos.crear);
router.put('/telefonos/:id', telefonos.actualizar);
router.delete('/telefonos/:id', telefonos.eliminar);

router.get('/redes-sociales', redes.listar);
router.post('/redes-sociales', redes.crear);
router.put('/redes-sociales/:id', redes.actualizar);
router.delete('/redes-sociales/:id', redes.eliminar);

router.get('/perfiles-sociales', perfiles.listar);
router.get('/perfiles-sociales/usuario/:usuarioId', perfiles.listarPorUsuario);
router.post('/perfiles-sociales', perfiles.crear);
router.put('/perfiles-sociales/:redSocialId/:usuarioId', perfiles.actualizar);
router.delete('/perfiles-sociales/:redSocialId/:usuarioId', perfiles.eliminar);

module.exports = router;
