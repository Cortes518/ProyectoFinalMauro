// Patrón Repository: todo el SQL de personas. Consultas siempre con parámetros.
const BaseDeDatos = require('../config/db');
const Usuario = require('../models/Usuario');

const sql = BaseDeDatos.obtener();

// fecha_nacimiento::text la entrega como "AAAA-MM-DD", sin corrimientos por zona horaria
const COLUMNAS = sql`id, primer_nombre, segundo_nombre, primer_apellido, segundo_apellido,
  fecha_nacimiento::text AS fecha_nacimiento, ciudad_domicilio, estado`;

async function listarActivos() {
  const filas = await sql`
    SELECT ${COLUMNAS} FROM personal_management.usuario
    WHERE estado = 1 ORDER BY primer_apellido, primer_nombre, id`;
  return filas.map(Usuario.desdeFila);
}

async function buscarActivo(id) {
  const [fila] = await sql`SELECT ${COLUMNAS} FROM personal_management.usuario WHERE id = ${id} AND estado = 1`;
  return fila ? Usuario.desdeFila(fila) : null;
}

async function crear(usuario) {
  const [fila] = await sql`
    INSERT INTO personal_management.usuario
      (primer_nombre, segundo_nombre, primer_apellido, segundo_apellido, fecha_nacimiento, edad, ciudad_domicilio, estado)
    VALUES (${usuario.primerNombre}, ${usuario.segundoNombre}, ${usuario.primerApellido}, ${usuario.segundoApellido},
            ${usuario.fechaNacimiento}, ${usuario.edad}, ${usuario.ciudadDomicilio}, 1)
    RETURNING ${COLUMNAS}`;
  return Usuario.desdeFila(fila);
}

async function actualizar(id, usuario) {
  const [fila] = await sql`
    UPDATE personal_management.usuario SET
      primer_nombre = ${usuario.primerNombre},
      segundo_nombre = ${usuario.segundoNombre},
      primer_apellido = ${usuario.primerApellido},
      segundo_apellido = ${usuario.segundoApellido},
      fecha_nacimiento = ${usuario.fechaNacimiento},
      edad = ${usuario.edad},
      ciudad_domicilio = ${usuario.ciudadDomicilio}
    WHERE id = ${id} AND estado = 1
    RETURNING ${COLUMNAS}`;
  return fila ? Usuario.desdeFila(fila) : null;
}

// Borrado lógico. Devuelve true si la persona existía y estaba activa.
async function desactivar(id) {
  const filas = await sql`UPDATE personal_management.usuario SET estado = 0 WHERE id = ${id} AND estado = 1 RETURNING id`;
  return filas.length === 1;
}

module.exports = { listarActivos, buscarActivo, crear, actualizar, desactivar };
