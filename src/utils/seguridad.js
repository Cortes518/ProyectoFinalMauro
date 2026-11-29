// Contraseñas con crypto.scrypt + sal, códigos aleatorios y JWT.
const crypto = require('node:crypto');
const { promisify } = require('node:util');
const jwt = require('jsonwebtoken');
const { jwtSecret, jwtExpiresIn } = require('../config/env');

const scrypt = promisify(crypto.scrypt);

// Formato guardado: "sal:hash" (hexadecimal). La sal es distinta en cada cuenta.
async function hashPassword(password) {
  const sal = crypto.randomBytes(16).toString('hex');
  const hash = await scrypt(password, sal, 64);
  return `${sal}:${hash.toString('hex')}`;
}

async function verificarPassword(password, almacenado) {
  const [sal, hash] = String(almacenado || '').split(':');
  if (!sal || !hash) return false;
  const esperado = Buffer.from(hash, 'hex');
  const calculado = await scrypt(password, sal, 64);
  // timingSafeEqual evita deducir el hash midiendo el tiempo de respuesta
  return esperado.length === calculado.length && crypto.timingSafeEqual(esperado, calculado);
}

// Los códigos se guardan como HMAC-SHA256 con el secreto del servidor: aunque alguien
// lea la tabla, no puede probar los 1.000.000 de códigos posibles sin el secreto.
function hashCodigo(codigo) {
  return crypto.createHmac('sha256', jwtSecret).update(String(codigo)).digest('hex');
}

const codigoNumerico = () => crypto.randomInt(0, 1_000_000).toString().padStart(6, '0');
const textoAleatorio = (bytes = 32) => crypto.randomBytes(bytes).toString('hex');

function firmarToken(cuenta) {
  return jwt.sign({ sub: String(cuenta.id), correo: cuenta.correo }, jwtSecret, {
    algorithm: 'HS256',
    expiresIn: jwtExpiresIn
  });
}

module.exports = { hashPassword, verificarPassword, hashCodigo, codigoNumerico, textoAleatorio, firmarToken };
