// Controladores: solo traducen la petición HTTP a una llamada del servicio.
const responder = require('./responder');
const servicio = require('../services/usuarioService');

module.exports = {
  listar: responder(() => servicio.listar()),
  obtener: responder(req => servicio.obtener(req.params.id)),
  crear: responder(req => servicio.crear(req.body || {}), 201),
  actualizar: responder(req => servicio.actualizar(req.params.id, req.body || {})),
  eliminar: responder(req => servicio.eliminar(req.params.id))
};
