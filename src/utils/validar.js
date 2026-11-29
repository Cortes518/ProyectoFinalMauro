// Reglas de validación (numeral 8.3). Cada función devuelve el valor ya limpio o lanza
// un AppError 400 que dice qué campo falla. Las usan los setters de las clases del dominio.
const AppError = require('./AppError');

function falla(campo, mensaje) {
  return new AppError(400, 'Datos inválidos', [{ campo, mensaje }]);
}

function texto(valor, campo, max, { requerido = true } = {}) {
  if (valor === undefined || valor === null || String(valor).trim() === '') {
    if (requerido) throw falla(campo, `${campo} es obligatorio`);
    return null;
  }
  if (typeof valor !== 'string') throw falla(campo, `${campo} debe ser texto`);
  const limpio = valor.trim();
  if (limpio.length > max) throw falla(campo, `${campo} admite máximo ${max} caracteres`);
  return limpio;
}

function correo(valor, campo = 'correo') {
  const limpio = texto(valor, campo, 120).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(limpio)) throw falla(campo, 'El correo no tiene un formato válido');
  return limpio;
}

function passwordSegura(valor, campo = 'password') {
  if (typeof valor !== 'string' || valor.length < 8 || valor.length > 72) {
    throw falla(campo, 'La contraseña debe tener entre 8 y 72 caracteres');
  }
  if (!/[A-Z]/.test(valor) || !/[a-z]/.test(valor) || !/\d/.test(valor)) {
    throw falla(campo, 'La contraseña debe tener al menos una mayúscula, una minúscula y un número');
  }
  return valor;
}

function enteroPositivo(valor, campo) {
  const numero = Number(valor);
  if (!Number.isInteger(numero) || numero <= 0) throw falla(campo, `${campo} debe ser un entero positivo`);
  return numero;
}

// Ejecuta todas las validaciones y junta TODOS los errores en una sola respuesta 400.
// Recibe { campo: () => valorValidado } y devuelve { campo: valorValidado }.
function validarTodo(validaciones) {
  const resultado = {};
  const detalles = [];
  for (const [campo, validar] of Object.entries(validaciones)) {
    try {
      resultado[campo] = validar();
    } catch (error) {
      if (!(error instanceof AppError)) throw error;
      detalles.push(...error.detalles);
    }
  }
  if (detalles.length) throw new AppError(400, 'Datos inválidos', detalles);
  return resultado;
}

module.exports = { falla, texto, correo, passwordSegura, enteroPositivo, validarTodo };
