// Cliente HTTP de srv-gestion. Reenvía el token del usuario; no toca ninguna base de datos.
// GET /api/usuarios de srv-gestion ya entrega cada persona con sus teléfonos y perfiles.
const AppError = require('../utils/AppError');
const { gestionUrl, gestionTimeoutMs } = require('../config/env');
const { conReintentos, conRegistroDeTiempo } = require('./decoradores');

async function pedirPersonas(token) {
  let respuesta;
  try {
    respuesta = await fetch(`${gestionUrl}/api/usuarios`, {
      headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
      signal: AbortSignal.timeout(gestionTimeoutMs)
    });
  } catch (error) {
    // Caído, dirección mala o tardó más de GESTION_TIMEOUT_MS
    throw new AppError(503, 'El servicio de gestión de personal no responde. Intente de nuevo en un minuto.', [], error);
  }

  if (respuesta.status === 401) {
    throw new AppError(401, 'El servicio de gestión de personal rechazó el token');
  }
  if (!respuesta.ok) {
    throw new AppError(502, 'El servicio de gestión de personal respondió con un error', [],
      new Error(`srv-gestion respondió ${respuesta.status}`));
  }

  try {
    const personas = await respuesta.json();
    if (!Array.isArray(personas)) throw new Error('La respuesta no es una lista');
    return personas;
  } catch (error) {
    throw new AppError(502, 'El servicio de gestión de personal envió una respuesta inválida', [], error);
  }
}

// Decorada: 2 intentos si gestión no responde (502/503) y registro del tiempo de cada llamada
const obtenerPersonas = conRegistroDeTiempo(
  'GET srv-gestion /api/usuarios',
  conReintentos(pedirPersonas, { intentos: 2, reintentarSi: error => error.status === 502 || error.status === 503 })
);

module.exports = { obtenerPersonas };
