// Reglas de negocio de personas. Sin SQL (usa repositorios) y sin req/res.
const AppError = require('../utils/AppError');
const v = require('../utils/validar');
const Usuario = require('../models/Usuario');
const usuarios = require('../repositories/usuarioRepository');
const telefonos = require('../repositories/telefonoRepository');
const perfiles = require('../repositories/perfilSocialRepository');

async function obtenerActivoOFallar(id) {
  const usuario = await usuarios.buscarActivo(v.enteroPositivo(id, 'id'));
  if (!usuario) throw new AppError(404, `No existe una persona activa con id ${id}`);
  return usuario;
}

// Lista las personas activas CON sus teléfonos y perfiles (lo usa srv-reportes).
// Son 3 consultas en total, sin importar cuántas personas haya.
async function listar() {
  const [lista, todosTelefonos, todosPerfiles] = await Promise.all([
    usuarios.listarActivos(),
    telefonos.listar(),
    perfiles.listar()
  ]);
  const porId = new Map(lista.map(u => [u.id, u]));
  todosTelefonos.forEach(t => porId.get(t.usuarioId)?.agregarTelefono(t));
  todosPerfiles.forEach(p => porId.get(p.usuarioId)?.agregarPerfilSocial(p));
  return lista;
}

async function obtener(id) {
  const usuario = await obtenerActivoOFallar(id);
  const [suyosTelefonos, suyosPerfiles] = await Promise.all([
    telefonos.listarPorUsuario(usuario.id),
    perfiles.listarPorUsuario(usuario.id)
  ]);
  suyosTelefonos.forEach(t => usuario.agregarTelefono(t));
  suyosPerfiles.forEach(p => usuario.agregarPerfilSocial(p));
  return usuario;
}

async function crear(datos) {
  return usuarios.crear(Usuario.desdeDatos(datos));
}

async function actualizar(id, datos) {
  const idValido = v.enteroPositivo(id, 'id');
  const actualizado = await usuarios.actualizar(idValido, Usuario.desdeDatos(datos));
  if (!actualizado) throw new AppError(404, `No existe una persona activa con id ${id}`);
  return actualizado;
}

async function eliminar(id) {
  if (!(await usuarios.desactivar(v.enteroPositivo(id, 'id')))) {
    throw new AppError(404, `No existe una persona activa con id ${id}`);
  }
  return { mensaje: 'Persona eliminada (borrado lógico)' };
}

module.exports = { listar, obtener, crear, actualizar, eliminar, obtenerActivoOFallar };
