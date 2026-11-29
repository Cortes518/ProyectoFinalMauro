// Patrón Repository: SQL de los códigos de verificación de correo.
const BaseDeDatos = require('../config/db');

const sql = BaseDeDatos.obtener();

// Reemplaza el código vigente: el reenvío anula el anterior
async function reemplazar(cuentaId, codigoHash, minutos) {
  await sql.begin(async tx => {
    await tx`DELETE FROM authentication.verificacion WHERE cuenta_id = ${cuentaId}`;
    await tx`
      INSERT INTO authentication.verificacion (cuenta_id, codigo_hash, expira_en)
      VALUES (${cuentaId}, ${codigoHash}, now() + make_interval(mins => ${minutos}))`;
  });
}

async function buscarDeCuenta(cuentaId) {
  const [fila] = await sql`
    SELECT id, codigo_hash, intentos, usado, expira_en < now() AS vencido
    FROM authentication.verificacion WHERE cuenta_id = ${cuentaId}
    ORDER BY id DESC LIMIT 1`;
  return fila || null;
}

async function sumarIntento(id) {
  const [fila] = await sql`
    UPDATE authentication.verificacion SET intentos = intentos + 1 WHERE id = ${id} RETURNING intentos`;
  return fila.intentos;
}

// Marca el código como usado y la cuenta como verificada en una sola transacción
async function confirmar(id, cuentaId) {
  await sql.begin(async tx => {
    await tx`UPDATE authentication.verificacion SET usado = TRUE WHERE id = ${id}`;
    await tx`UPDATE authentication.cuenta SET verificada = TRUE WHERE id = ${cuentaId}`;
  });
}

module.exports = { reemplazar, buscarDeCuenta, sumarIntento, confirmar };
