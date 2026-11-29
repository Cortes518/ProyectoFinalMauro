// Patrón Repository: todo el SQL de cuentas e identidades vive aquí.
// Los servicios piden "buscar por correo" sin saber nada de tablas.
// Todas las consultas usan parámetros (${valor} en la plantilla de postgres).
const BaseDeDatos = require('../config/db');
const Cuenta = require('../models/Cuenta');

const sql = BaseDeDatos.obtener();

async function buscarPorCorreo(correo) {
  const [fila] = await sql`SELECT * FROM authentication.cuenta WHERE correo = ${correo}`;
  return fila ? Cuenta.desdeFila(fila) : null;
}

async function buscarPorId(id) {
  const [fila] = await sql`
    SELECT c.*, COALESCE(array_agg(i.proveedor) FILTER (WHERE i.proveedor IS NOT NULL), '{}') AS proveedores
    FROM authentication.cuenta c
    LEFT JOIN authentication.identidad i ON i.cuenta_id = c.id
    WHERE c.id = ${id}
    GROUP BY c.id`;
  return fila ? Cuenta.desdeFila(fila) : null;
}

async function buscarPorIdentidad(proveedor, proveedorId) {
  const [fila] = await sql`
    SELECT c.* FROM authentication.cuenta c
    JOIN authentication.identidad i ON i.cuenta_id = c.id
    WHERE i.proveedor = ${proveedor} AND i.proveedor_id = ${proveedorId}`;
  return fila ? Cuenta.desdeFila(fila) : null;
}

async function crear({ correo, nombre, passwordHash = null, verificada = false }) {
  const [fila] = await sql`
    INSERT INTO authentication.cuenta (correo, nombre, password_hash, verificada)
    VALUES (${correo}, ${nombre}, ${passwordHash}, ${verificada})
    RETURNING *`;
  return Cuenta.desdeFila(fila);
}

async function vincularIdentidad(cuentaId, proveedor, proveedorId) {
  await sql`
    INSERT INTO authentication.identidad (cuenta_id, proveedor, proveedor_id)
    VALUES (${cuentaId}, ${proveedor}, ${proveedorId})
    ON CONFLICT (proveedor, proveedor_id) DO NOTHING`;
}

// Al vincular un proveedor a una cuenta NO verificada se anula su contraseña:
// así nadie se apropia de un correo ajeno registrándolo antes que su dueño.
async function marcarVerificadaPorProveedor(cuentaId) {
  await sql`UPDATE authentication.cuenta SET verificada = TRUE, password_hash = NULL WHERE id = ${cuentaId}`;
}

module.exports = { buscarPorCorreo, buscarPorId, buscarPorIdentidad, crear, vincularIdentidad, marcarVerificadaPorProveedor };
