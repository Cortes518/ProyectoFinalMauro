// Registra los observadores de cada evento. Se carga una vez al iniciar la app.
const eventos = require('./eventos');
const correoService = require('../services/correoService');

eventos.suscribir('verificacionSolicitada', correoService.enviarCodigoVerificacion);

eventos.suscribir('verificacionSolicitada', ({ correo }) => {
  console.log(`[auditoría] código de verificación generado para ${correo}`);
});
