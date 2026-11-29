// Patrón Singleton: toda la aplicación comparte UN solo pool de conexiones a Supabase.
// Si cada repositorio creara el suyo, se agotarían las conexiones del plan gratuito.
const postgres = require('postgres');
const { databaseUrl, dbSsl } = require('./env');

class BaseDeDatos {
  static #instancia = null;

  static obtener() {
    if (!BaseDeDatos.#instancia) {
      BaseDeDatos.#instancia = postgres(databaseUrl, {
        prepare: false, // el pooler de Supabase en modo transacción no admite sentencias preparadas
        ssl: dbSsl ? 'require' : false,
        max: 5,
        connect_timeout: 15
      });
    }
    return BaseDeDatos.#instancia;
  }
}

module.exports = BaseDeDatos;
