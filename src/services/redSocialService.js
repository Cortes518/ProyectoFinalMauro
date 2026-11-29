// Reglas de negocio de redes sociales.
const AppError = require('../utils/AppError');
const v = require('../utils/validar');
const RedSocial = require('../models/RedSocial');
const redes = require('../repositories/redSocialRepository');

const listar = () => redes.listar();

const crear = datos => redes.crear(RedSocial.desdeDatos(datos));

async function actualizar(id, datos) {
  const actualizada = await redes.actualizar(v.enteroPositivo(id, 'id'), RedSocial.desdeDatos(datos));
  if (!actualizada) throw new AppError(404, `No existe una red social con id ${id}`);
  return actualizada;
}

// Con perfiles asociados la base de datos lo impide y se responde 409
async function eliminar(id) {
  if (!(await redes.eliminar(v.enteroPositivo(id, 'id')))) {
    throw new AppError(404, `No existe una red social con id ${id}`);
  }
  return { mensaje: 'Red social eliminada' };
}

module.exports = { listar, crear, actualizar, eliminar };
