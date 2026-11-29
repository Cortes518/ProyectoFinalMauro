// Controladores: leen la petición, llaman al servicio y responden. Sin SQL ni reglas.
const authService = require('../services/authService');
const { appRedirectUrl } = require('../config/env');
const AppError = require('../utils/AppError');

async function registro(req, res, next) {
  try {
    res.status(201).json(await authService.registrar(req.body || {}));
  } catch (error) {
    next(error);
  }
}

async function verificar(req, res, next) {
  try {
    res.json(await authService.verificar(req.body || {}));
  } catch (error) {
    next(error);
  }
}

async function reenviarVerificacion(req, res, next) {
  try {
    res.json(await authService.reenviarVerificacion(req.body || {}));
  } catch (error) {
    next(error);
  }
}

async function login(req, res, next) {
  try {
    res.json(await authService.login(req.body || {}));
  } catch (error) {
    next(error);
  }
}

// GET /api/auth/google | /api/auth/facebook -> redirige al proveedor
function iniciarOAuth(proveedor) {
  return async (req, res, next) => {
    try {
      res.redirect(await authService.iniciarOAuth(proveedor));
    } catch (error) {
      next(error);
    }
  };
}

// GET /api/auth/:proveedor/callback -> vuelve a la app con ?codigo=... o ?error=...
// El JWT nunca viaja en la URL: la app cambia el código en POST /api/auth/oauth/token.
function callbackOAuth(proveedor) {
  return async (req, res) => {
    const destino = new URL(appRedirectUrl);
    try {
      destino.searchParams.set('codigo', await authService.completarOAuth(proveedor, req.query));
    } catch (error) {
      if (!(error instanceof AppError) || error.status >= 500) console.error(`[OAuth ${proveedor}]`, error.causa || error);
      destino.searchParams.set('error', error instanceof AppError ? error.message : 'Error interno al iniciar sesión');
    }
    res.redirect(destino.toString());
  };
}

async function canjearCodigoOAuth(req, res, next) {
  try {
    res.json(await authService.canjearCodigoOAuth(req.body || {}));
  } catch (error) {
    next(error);
  }
}

// Página de prueba para la entrega (APP_REDIRECT_URL apunta aquí): muestra lo recibido
function resultadoOAuth(req, res) {
  const { codigo, error } = req.query;
  if (error) return res.status(400).json({ error: String(error), detalles: [] });
  if (!codigo) return res.status(400).json({ error: 'No se recibió ningún código', detalles: [] });
  res.json({
    mensaje: 'Inicio de sesión correcto. Cambie este código por el token con POST /api/auth/oauth/token (vence en 5 minutos).',
    codigo: String(codigo)
  });
}

async function perfil(req, res, next) {
  try {
    res.json(await authService.perfil(req.cuenta.sub));
  } catch (error) {
    next(error);
  }
}

module.exports = {
  registro,
  verificar,
  reenviarVerificacion,
  login,
  iniciarOAuth,
  callbackOAuth,
  canjearCodigoOAuth,
  resultadoOAuth,
  perfil
};
