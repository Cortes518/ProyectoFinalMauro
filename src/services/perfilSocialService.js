// Reglas de negocio de perfiles sociales.
const AppError = require('../utils/AppError');
const v = require('../utils/validar');
const PerfilSocial = require('../models/PerfilSocial');
const perfiles = require('../repositories/perfilSocialRepository');
const usuarios = require('../repositories/usuarioRepository');
const { obtenerActivoOFallar } = require('./usuarioService');

const listar = () => perfiles.listar();

async function listarPorUsuario(usuarioId) {
  const usuario = await obtenerActivoOFallar(usuarioId);
  return perfiles.listarPorUsuario(usuario.id);
}

// Duplicado (misma persona y misma red) -> 409; red inexistente -> 400 (manejador central)
async function crear(datos) {
  const perfil = PerfilSocial.desdeDatos(datos);
  if (!(await usuarios.buscarActivo(perfil.usuarioId))) {
    throw new AppError(400, 'Datos inválidos', [{ campo: 'usuarioId', mensaje: `No existe una persona activa con id ${perfil.usuarioId}` }]);
  }
  return perfiles.crear(perfil);
}

// Solo se cambia la dirección: la red y la persona forman la llave del perfil
async function actualizar(redSocialId, usuarioId, datos) {
  const ids = v.asignar(new PerfilSocial(), { redSocialId, usuarioId, urlPerfil: datos.urlPerfil });
  const actualizado = await perfiles.actualizar(ids.redSocialId, ids.usuarioId, ids.urlPerfil);
  if (!actualizado) throw new AppError(404, 'No existe un perfil de esa persona en esa red social');
  return actualizado;
}

async function eliminar(redSocialId, usuarioId) {
  const ids = v.asignar(new PerfilSocial(), { redSocialId, usuarioId });
  if (!(await perfiles.eliminar(ids.redSocialId, ids.usuarioId))) {
    throw new AppError(404, 'No existe un perfil de esa persona en esa red social');
  }
  return { mensaje: 'Perfil social eliminado' };
}

module.exports = { listar, listarPorUsuario, crear, actualizar, eliminar };
