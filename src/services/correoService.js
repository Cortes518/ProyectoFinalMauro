// Envío del correo de verificación con EmailJS desde el backend (@emailjs/nodejs).
// La plantilla de EmailJS debe usar {{to_email}} en "To Email" y {{codigo}} en el cuerpo.
const emailjs = require('@emailjs/nodejs');
const { emailjs: config } = require('../config/env');

async function enviarCodigoVerificacion({ correo, nombre, codigo, minutos }) {
  if (!config.serviceId || !config.templateId || !config.publicKey || !config.privateKey) {
    throw new Error('EmailJS no está configurado (faltan variables EMAILJS_*)');
  }
  await emailjs.send(
    config.serviceId,
    config.templateId,
    { to_email: correo, nombre, codigo, minutos },
    { publicKey: config.publicKey, privateKey: config.privateKey }
  );
}

module.exports = { enviarCodigoVerificacion };
