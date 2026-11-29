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

const env = process.env;

module.exports = {
  port: env.PORT || env.SERVER_PORT || 3001,
  publicUrl: (env.PUBLIC_URL || `http://localhost:${env.PORT || 3001}`).replace(/\/$/, ''),
  databaseUrl: env.DATABASE_URL,
  dbSsl: env.DB_SSL !== 'false',
  jwtSecret: env.JWT_SECRET,
  jwtExpiresIn: env.JWT_EXPIRES_IN || '1h',
  corsOrigin: env.CORS_ORIGIN || '*',
  appRedirectUrl: env.APP_REDIRECT_URL || `http://localhost:${env.PORT || 3001}/api/auth/oauth/resultado`,
  google: { clientId: env.GOOGLE_CLIENT_ID, clientSecret: env.GOOGLE_CLIENT_SECRET },
  facebook: { clientId: env.FACEBOOK_APP_ID, clientSecret: env.FACEBOOK_APP_SECRET },
  emailjs: {
    serviceId: env.EMAILJS_SERVICE_ID,
    templateId: env.EMAILJS_TEMPLATE_ID,
    publicKey: env.EMAILJS_PUBLIC_KEY,
    privateKey: env.EMAILJS_PRIVATE_KEY
  }
};
