// Lee la configuración desde variables de entorno. En local vienen del archivo .env
// (process.loadEnvFile existe desde Node 20.12); en la nube, del panel de la plataforma.
// Este servicio NO tiene base de datos: pide los datos a srv-gestion por HTTPS.
try {
  process.loadEnvFile();
} catch {
  // Sin .env: se usan las variables que ya tenga el entorno
}

for (const nombre of ['JWT_SECRET', 'GESTION_URL']) {
  if (!process.env[nombre]) throw new Error(`Falta la variable de entorno ${nombre}`);
}

module.exports = {
  port: process.env.PORT || process.env.SERVER_PORT || 3002,
  jwtSecret: process.env.JWT_SECRET,
  gestionUrl: process.env.GESTION_URL.replace(/\/$/, ''),
  gestionTimeoutMs: Number(process.env.GESTION_TIMEOUT_MS) || 45000,
  corsOrigin: process.env.CORS_ORIGIN || '*'
};
