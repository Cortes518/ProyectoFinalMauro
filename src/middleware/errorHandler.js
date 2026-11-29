// Manejador de errores centralizado: traduce cualquier error a un código HTTP y al formato
// { "error": "mensaje", "detalles": [] }. El cliente nunca ve la traza ni el SQL;
// el detalle solo se registra en la consola del servidor.
const AppError = require('../utils/AppError');

// Mensajes claros para las restricciones UNIQUE de la base de datos
const DUPLICADOS = {
  perfil_social_pkey: 'La persona ya tiene un perfil en esa red social',
  red_social_nombre_key: 'Ya existe una red social con ese nombre'
};

function rutaNoEncontrada(req, res) {
  res.status(404).json({ error: `No existe la ruta ${req.method} ${req.path}`, detalles: [] });
}

// eslint-disable-next-line no-unused-vars
function manejadorErrores(err, req, res, next) {
  if (err instanceof AppError) {
    if (err.status >= 500) console.error(`[${req.method} ${req.originalUrl}]`, err.causa || err.message);
    return res.status(err.status).json({ error: err.message, detalles: err.detalles });
  }
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'El cuerpo de la petición no es un JSON válido', detalles: [] });
  }
  if (err.code === '23505') {
    return res.status(409).json({ error: DUPLICADOS[err.constraint_name] || 'El registro ya existe', detalles: [] });
  }
  if (err.code === '23503') {
    return req.method === 'DELETE'
      ? res.status(409).json({ error: 'No se puede eliminar: tiene registros relacionados', detalles: [] })
      : res.status(400).json({ error: 'Hace referencia a un registro que no existe', detalles: [] });
  }

  console.error(`[${req.method} ${req.originalUrl}]`, err);
  res.status(500).json({ error: 'Error interno del servidor', detalles: [] });
}

module.exports = { rutaNoEncontrada, manejadorErrores };
