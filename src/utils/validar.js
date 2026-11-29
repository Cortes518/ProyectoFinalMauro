// Reglas de validación (numeral 8.3). Cada función devuelve el valor ya limpio o lanza
// un AppError 400 que dice qué campo falla. Las usan los setters de las clases del dominio.
const AppError = require('./AppError');

const ZONA_HORARIA = 'America/Bogota';
const TIPOS_TELEFONO = ['Celular', 'Fijo', 'Trabajo', 'Otro'];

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

function enteroPositivo(valor, campo) {
  const numero = Number(valor);
  if (valor === null || valor === '' || !Number.isInteger(numero) || numero <= 0) {
    throw falla(campo, `${campo} debe ser un entero positivo`);
  }
  return numero;
}

// Fecha de hoy en Colombia como "AAAA-MM-DD" (el servidor en la nube está en UTC)
const hoy = () => new Date().toLocaleDateString('en-CA', { timeZone: ZONA_HORARIA });

// Acepta "AAAA-MM-DD"; debe ser una fecha real (no 2026-02-30), no futura y desde 1900
function fechaPasada(valor, campo) {
  const fecha = typeof valor === 'string' ? valor.trim().slice(0, 10) : '';
  const real = /^\d{4}-\d{2}-\d{2}$/.test(fecha) && new Date(`${fecha}T00:00:00Z`).toISOString().startsWith(fecha);
  if (!real) throw falla(campo, `${campo} debe ser una fecha real con formato AAAA-MM-DD`);
  if (fecha > hoy()) throw falla(campo, `${campo} no puede ser una fecha futura`);
  if (fecha < '1900-01-01') throw falla(campo, `${campo} no puede ser anterior a 1900`);
  return fecha;
}

function numeroTelefono(valor, campo) {
  const limpio = typeof valor === 'string' || typeof valor === 'number' ? String(valor).trim() : '';
  if (!/^\+?\d{7,15}$/.test(limpio)) throw falla(campo, `${campo} debe tener entre 7 y 15 dígitos (admite + inicial)`);
  return limpio;
}

// Acepta mayúsculas/minúsculas y lo guarda con el nombre oficial ("celular" -> "Celular")
function tipoTelefono(valor, campo) {
  const tipo = TIPOS_TELEFONO.find(t => t.toLowerCase() === String(valor ?? '').trim().toLowerCase());
  if (!tipo) throw falla(campo, `${campo} debe ser uno de: ${TIPOS_TELEFONO.join(', ')}`);
  return tipo;
}

function url(valor, campo, max) {
  const limpio = texto(valor, campo, max);
  let valida = /^https?:\/\/\S+$/i.test(limpio);
  try {
    new URL(limpio);
  } catch {
    valida = false;
  }
  if (!valida) throw falla(campo, `${campo} debe ser una dirección web que empiece por http:// o https://`);
  return limpio;
}

// 1/0, true/false -> 1/0
function indicador(valor, campo) {
  if (valor === true || valor === 1 || valor === '1') return 1;
  if (valor === false || valor === 0 || valor === '0') return 0;
  throw falla(campo, `${campo} debe ser 1 (sí) o 0 (no)`);
}

// Asigna cada dato con su setter y junta TODOS los errores en una sola respuesta 400
function asignar(entidad, datos) {
  const detalles = [];
  for (const [campo, valor] of Object.entries(datos)) {
    try {
      entidad[campo] = valor;
    } catch (error) {
      if (!(error instanceof AppError)) throw error;
      detalles.push(...error.detalles);
    }
  }
  if (detalles.length) throw new AppError(400, 'Datos inválidos', detalles);
  return entidad;
}

module.exports = {
  TIPOS_TELEFONO,
  hoy,
  falla,
  texto,
  enteroPositivo,
  fechaPasada,
  numeroTelefono,
  tipoTelefono,
  url,
  indicador,
  asignar
};
