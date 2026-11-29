// Reglas de negocio de teléfonos.
const AppError = require('../utils/AppError');
const v = require('../utils/validar');
const Telefono = require('../models/Telefono');
const telefonos = require('../repositories/telefonoRepository');
const usuarios = require('../repositories/usuarioRepository');
const { obtenerActivoOFallar } = require('./usuarioService');

// El teléfono debe pertenecer a una persona que exista y esté activa (si no, 400)
async function exigirPersona(usuarioId) {
  if (!(await usuarios.buscarActivo(usuarioId))) {
    throw new AppError(400, 'Datos inválidos', [{ campo: 'usuarioId', mensaje: `No existe una persona activa con id ${usuarioId}` }]);
  }
}

const listar = () => telefonos.listar();

async function listarPorUsuario(usuarioId) {
  const usuario = await obtenerActivoOFallar(usuarioId);
  return telefonos.listarPorUsuario(usuario.id);
}

async function crear(datos) {
  const telefono = Telefono.desdeDatos(datos);
  await exigirPersona(telefono.usuarioId);
  return telefonos.crear(telefono);
}

async function actualizar(id, datos) {
  const idValido = v.enteroPositivo(id, 'id');
  const telefono = Telefono.desdeDatos(datos);
  await exigirPersona(telefono.usuarioId);
  const actualizado = await telefonos.actualizar(idValido, telefono);
  if (!actualizado) throw new AppError(404, `No existe un teléfono con id ${id}`);
  return actualizado;
}

async function eliminar(id) {
  if (!(await telefonos.eliminar(v.enteroPositivo(id, 'id')))) {
    throw new AppError(404, `No existe un teléfono con id ${id}`);
  }
  return { mensaje: 'Teléfono eliminado' };
}

module.exports = { listar, listarPorUsuario, crear, actualizar, eliminar };
