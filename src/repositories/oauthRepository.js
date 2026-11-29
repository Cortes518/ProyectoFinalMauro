// Patrón Repository: SQL del "state" de OAuth y de los códigos de un solo uso.
// Se guardan en la base (no en memoria) porque el servicio puede reiniciarse o
// correr en varias instancias.
const BaseDeDatos = require('../config/db');

const sql = BaseDeDatos.obtener();

async function guardarState(state, proveedor, minutos) {
  // Aprovecha para limpiar los vencidos
  await sql`DELETE FROM authentication.oauth_state WHERE expira_en < now()`;
  await sql`
    INSERT INTO authentication.oauth_state (state, proveedor, expira_en)
    VALUES (${state}, ${proveedor}, now() + make_interval(mins => ${minutos}))`;
}

// Lo borra al usarlo: un state solo sirve una vez. Devuelve true si era válido.
async function consumirState(state, proveedor) {
  const filas = await sql`
    DELETE FROM authentication.oauth_state
    WHERE state = ${state} AND proveedor = ${proveedor} AND expira_en > now()
    RETURNING state`;
  return filas.length === 1;
}

async function guardarCodigo(codigoHash, cuentaId, minutos) {
  await sql`DELETE FROM authentication.codigo_oauth WHERE expira_en < now() OR usado`;
  await sql`
    INSERT INTO authentication.codigo_oauth (codigo_hash, cuenta_id, expira_en)
    VALUES (${codigoHash}, ${cuentaId}, now() + make_interval(mins => ${minutos}))`;
}

// Un solo UPDATE marca el código como usado: dos peticiones simultáneas no pueden usarlo
async function consumirCodigo(codigoHash) {
  const [fila] = await sql`
    UPDATE authentication.codigo_oauth SET usado = TRUE
    WHERE codigo_hash = ${codigoHash} AND NOT usado AND expira_en > now()
    RETURNING cuenta_id`;
  return fila ? fila.cuenta_id : null;
}

module.exports = { guardarState, consumirState, guardarCodigo, consumirCodigo };
