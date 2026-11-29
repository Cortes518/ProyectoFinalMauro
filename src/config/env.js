// Lee la configuración desde variables de entorno. En local vienen del archivo .env
// (process.loadEnvFile existe desde Node 20.12); en la nube, del panel de la plataforma.
try {
  process.loadEnvFile();
} catch {
  // Sin .env: se usan las variables que ya tenga el entorno
}

for (const nombre of ['DATABASE_URL', 'JWT_SECRET']) {
  if (!process.env[nombre]) throw new Error(`Falta la variable de entorno ${nombre}`);
}

module.exports = {
  port: process.env.PORT || process.env.SERVER_PORT || 3000,
  databaseUrl: process.env.DATABASE_URL,
  dbSsl: process.env.DB_SSL !== 'false',
  jwtSecret: process.env.JWT_SECRET,
  corsOrigin: process.env.CORS_ORIGIN || '*'
};
