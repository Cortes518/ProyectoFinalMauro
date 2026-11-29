// Exige "Authorization: Bearer <token>" y verifica el JWT con el secreto compartido.
// Responde 401 si falta, es falso o expiró.
const jwt = require('jsonwebtoken');
const { jwtSecret } = require('../config/env');
const AppError = require('../utils/AppError');

function requiereToken(req, res, next) {
  const [esquema, token] = (req.headers.authorization || '').split(' ');
  if (esquema !== 'Bearer' || !token) {
    return next(new AppError(401, 'Debe iniciar sesión: falta el token'));
  }
  try {
    // Fijar el algoritmo impide aceptar tokens sin firma o firmados de otra forma
    req.cuenta = jwt.verify(token, jwtSecret, { algorithms: ['HS256'] });
    next();
  } catch {
    next(new AppError(401, 'El token no es válido o ya expiró'));
  }
}

module.exports = requiereToken;
