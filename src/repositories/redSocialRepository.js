// Patrón Repository: SQL de redes sociales.
const BaseDeDatos = require('../config/db');
const RedSocial = require('../models/RedSocial');

const sql = BaseDeDatos.obtener();

async function listar() {
  const filas = await sql`SELECT * FROM personal_management.red_social ORDER BY nombre`;
  return filas.map(RedSocial.desdeFila);
}

async function crear(red) {
  const [fila] = await sql`
    INSERT INTO personal_management.red_social (nombre, url) VALUES (${red.nombre}, ${red.url}) RETURNING *`;
  return RedSocial.desdeFila(fila);
}

async function actualizar(id, red) {
  const [fila] = await sql`
    UPDATE personal_management.red_social SET nombre = ${red.nombre}, url = ${red.url}
    WHERE id = ${id} RETURNING *`;
  return fila ? RedSocial.desdeFila(fila) : null;
}

// Si tiene perfiles asociados, PostgreSQL lanza el error 23503 y el manejador central responde 409
async function eliminar(id) {
  const filas = await sql`DELETE FROM personal_management.red_social WHERE id = ${id} RETURNING id`;
  return filas.length === 1;
}

module.exports = { listar, crear, actualizar, eliminar };
