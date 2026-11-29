const responder = require('./responder');
const servicio = require('../services/perfilSocialService');

module.exports = {
  listar: responder(() => servicio.listar()),
  listarPorUsuario: responder(req => servicio.listarPorUsuario(req.params.usuarioId)),
  crear: responder(req => servicio.crear(req.body || {}), 201),
  actualizar: responder(req => servicio.actualizar(req.params.redSocialId, req.params.usuarioId, req.body || {})),
  eliminar: responder(req => servicio.eliminar(req.params.redSocialId, req.params.usuarioId))
};
