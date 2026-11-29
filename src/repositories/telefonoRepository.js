// Patrón Repository: SQL de teléfonos. Solo se listan los de personas activas.
const BaseDeDatos = require('../config/db');
const Telefono = require('../models/Telefono');

const sql = BaseDeDatos.obtener();

async function listar() {
  const filas = await sql`
    SELECT t.* FROM personal_management.telefono t
    JOIN personal_management.usuario u ON u.id = t.usuario_id AND u.estado = 1
    ORDER BY t.usuario_id, t.id`;
  return filas.map(Telefono.desdeFila);
}

async function listarPorUsuario(usuarioId) {
  const filas = await sql`SELECT * FROM personal_management.telefono WHERE usuario_id = ${usuarioId} ORDER BY id`;
  return filas.map(Telefono.desdeFila);
}

async function crear(telefono) {
  const [fila] = await sql`
    INSERT INTO personal_management.telefono (numero_telefono, tipo_telefono, usuario_id, activo)
    VALUES (${telefono.numeroTelefono}, ${telefono.tipoTelefono}, ${telefono.usuarioId}, ${telefono.activo})
    RETURNING *`;
  return Telefono.desdeFila(fila);
}

async function actualizar(id, telefono) {
  const [fila] = await sql`
    UPDATE personal_management.telefono SET
      numero_telefono = ${telefono.numeroTelefono},
      tipo_telefono = ${telefono.tipoTelefono},
      usuario_id = ${telefono.usuarioId},
      activo = ${telefono.activo}
    WHERE id = ${id}
    RETURNING *`;
  return fila ? Telefono.desdeFila(fila) : null;
}

async function eliminar(id) {
  const filas = await sql`DELETE FROM personal_management.telefono WHERE id = ${id} RETURNING id`;
  return filas.length === 1;
}

module.exports = { listar, listarPorUsuario, crear, actualizar, eliminar };
