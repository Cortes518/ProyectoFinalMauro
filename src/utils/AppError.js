// Error "esperado" con su código HTTP. El manejador central lo convierte en
// { "error": "mensaje", "detalles": [] }. "causa" guarda el error original para el
// registro del servidor; nunca se envía al cliente.
class AppError extends Error {
  constructor(status, mensaje, detalles = [], causa = undefined) {
    super(mensaje);
    this.status = status;
    this.detalles = detalles;
    this.causa = causa;
  }
}

module.exports = AppError;
