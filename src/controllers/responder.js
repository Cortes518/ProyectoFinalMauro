// Envuelve cada acción del controlador en try/catch: si algo falla, el error va al
// manejador central (next) y el servicio sigue funcionando.
function responder(accion, status = 200) {
  return async (req, res, next) => {
    try {
      res.status(status).json(await accion(req));
    } catch (error) {
      next(error);
    }
  };
}

module.exports = responder;
