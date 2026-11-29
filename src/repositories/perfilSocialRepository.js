// Patrón Repository: SQL de perfiles sociales (con el nombre de la red incluido).
const BaseDeDatos = require('../config/db');
const PerfilSocial = require('../models/PerfilSocial');

const sql = BaseDeDatos.obtener();

async function listar() {
  const filas = await sql`
    SELECT p.*, r.nombre AS red_social_nombre
    FROM personal_management.perfil_social p
    JOIN personal_management.red_social r ON r.id = p.red_social_id
    JOIN personal_management.usuario u ON u.id = p.usuario_id AND u.estado = 1
    ORDER BY p.usuario_id, r.nombre`;
  return filas.map(PerfilSocial.desdeFila);
}

async function listarPorUsuario(usuarioId) {
  const filas = await sql`
    SELECT p.*, r.nombre AS red_social_nombre
    FROM personal_management.perfil_social p
    JOIN personal_management.red_social r ON r.id = p.red_social_id
    WHERE p.usuario_id = ${usuarioId}
    ORDER BY r.nombre`;
  return filas.map(PerfilSocial.desdeFila);
}

// Una persona con dos perfiles en la misma red viola la llave primaria (23505 -> 409)
async function crear(perfil) {
  const [fila] = await sql`
    WITH nuevo AS (
      INSERT INTO personal_management.perfil_social (red_social_id, usuario_id, url_perfil)
      VALUES (${perfil.redSocialId}, ${perfil.usuarioId}, ${perfil.urlPerfil})
      RETURNING *
    )
    SELECT nuevo.*, r.nombre AS red_social_nombre
    FROM nuevo JOIN personal_management.red_social r ON r.id = nuevo.red_social_id`;
  return PerfilSocial.desdeFila(fila);
}

async function actualizar(redSocialId, usuarioId, urlPerfil) {
  const [fila] = await sql`
    WITH editado AS (
      UPDATE personal_management.perfil_social SET url_perfil = ${urlPerfil}
      WHERE red_social_id = ${redSocialId} AND usuario_id = ${usuarioId}
      RETURNING *
    )
    SELECT editado.*, r.nombre AS red_social_nombre
    FROM editado JOIN personal_management.red_social r ON r.id = editado.red_social_id`;
  return fila ? PerfilSocial.desdeFila(fila) : null;
}

async function eliminar(redSocialId, usuarioId) {
  const filas = await sql`
    DELETE FROM personal_management.perfil_social
    WHERE red_social_id = ${redSocialId} AND usuario_id = ${usuarioId}
    RETURNING red_social_id`;
  return filas.length === 1;
}

module.exports = { listar, listarPorUsuario, crear, actualizar, eliminar };
