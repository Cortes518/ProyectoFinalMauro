// Manejador de errores centralizado: traduce cualquier error a un código HTTP y al formato
// { "error": "mensaje", "detalles": [] }. Nunca se envía un PDF incompleto ni la traza.
const AppError = require('../utils/AppError');

function rutaNoEncontrada(req, res) {
  res.status(404).json({ error: `No existe la ruta ${req.method} ${req.path}`, detalles: [] });
}

// eslint-disable-next-line no-unused-vars
function manejadorErrores(err, req, res, next) {
  if (err instanceof AppError) {
    if (err.status >= 500) console.error(`[${req.method} ${req.originalUrl}]`, err.causa || err.message);
    return res.status(err.status).json({ error: err.message, detalles: err.detalles });
  }
  console.error(`[${req.method} ${req.originalUrl}]`, err);
  res.status(500).json({ error: 'Error interno del servidor', detalles: [] });
}

module.exports = { rutaNoEncontrada, manejadorErrores };
