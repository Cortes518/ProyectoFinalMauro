const responder = require('./responder');
const servicio = require('../services/redSocialService');

module.exports = {
  listar: responder(() => servicio.listar()),
  crear: responder(req => servicio.crear(req.body || {}), 201),
  actualizar: responder(req => servicio.actualizar(req.params.id, req.body || {})),
  eliminar: responder(req => servicio.eliminar(req.params.id))
};
