// Reglas de negocio de la autenticación. No conoce req/res ni SQL:
// usa los repositorios para los datos y las estrategias OAuth para los proveedores.
const AppError = require('../utils/AppError');
const v = require('../utils/validar');
const seguridad = require('../utils/seguridad');
const { jwtExpiresIn } = require('../config/env');
const cuentas = require('../repositories/cuentaRepository');
const verificaciones = require('../repositories/verificacionRepository');
const oauth = require('../repositories/oauthRepository');
const { crearEstrategia } = require('../oauth/fabricaEstrategias');
const eventos = require('../events/eventos');

const MINUTOS_CODIGO = 15;
const MAX_INTENTOS = 5;
const MINUTOS_STATE = 10;
const MINUTOS_CODIGO_OAUTH = 5;

function sesion(cuenta) {
  return { token: seguridad.firmarToken(cuenta), tipo: 'Bearer', expiraEn: jwtExpiresIn, cuenta };
}

// Genera un código nuevo (anula el anterior) y avisa a los observadores, que envían el correo.
// Devuelve false si el correo no se pudo enviar.
async function enviarVerificacion(cuenta) {
  const codigo = seguridad.codigoNumerico();
  await verificaciones.reemplazar(cuenta.id, seguridad.hashCodigo(codigo), MINUTOS_CODIGO);
  return eventos.emitir('verificacionSolicitada', {
    correo: cuenta.correo,
    nombre: cuenta.nombre,
    codigo,
    minutos: MINUTOS_CODIGO
  });
}

async function registrar(datos) {
  const { correo, nombre, password } = v.validarTodo({
    correo: () => v.correo(datos.correo),
    nombre: () => v.texto(datos.nombre, 'nombre', 100),
    password: () => v.passwordSegura(datos.password)
  });

  if (await cuentas.buscarPorCorreo(correo)) throw new AppError(409, 'Ya existe una cuenta con ese correo');

  const cuenta = await cuentas.crear({ correo, nombre, passwordHash: await seguridad.hashPassword(password) });
  const correoEnviado = await enviarVerificacion(cuenta);

  return {
    mensaje: correoEnviado
      ? `Cuenta creada. Enviamos un código de verificación a ${correo} (vence en ${MINUTOS_CODIGO} minutos).`
      : 'Cuenta creada, pero no se pudo enviar el correo de verificación. Pida el reenvío.',
    correoEnviado,
    cuenta
  };
}

async function verificar(datos) {
  const { correo, codigo } = v.validarTodo({
    correo: () => v.correo(datos.correo),
    codigo: () => {
      if (!/^\d{6}$/.test(String(datos.codigo ?? ''))) throw v.falla('codigo', 'El código debe tener 6 dígitos');
      return String(datos.codigo);
    }
  });

  const cuenta = await cuentas.buscarPorCorreo(correo);
  if (cuenta?.verificada) return { mensaje: 'La cuenta ya estaba verificada' };

  const registro = cuenta && (await verificaciones.buscarDeCuenta(cuenta.id));
  if (!registro || registro.usado || registro.vencido) {
    throw new AppError(400, 'El código no es válido, ya se usó o venció. Pida uno nuevo.');
  }
  if (registro.intentos >= MAX_INTENTOS) {
    throw new AppError(400, `Superó los ${MAX_INTENTOS} intentos. Pida un código nuevo.`);
  }
  if (seguridad.hashCodigo(codigo) !== registro.codigo_hash) {
    const intentos = await verificaciones.sumarIntento(registro.id);
    throw new AppError(400, 'El código es incorrecto', [
      { campo: 'codigo', mensaje: `Le quedan ${Math.max(0, MAX_INTENTOS - intentos)} intentos` }
    ]);
  }

  await verificaciones.confirmar(registro.id, cuenta.id);
  return { mensaje: 'Cuenta verificada. Ya puede iniciar sesión.' };
}

async function reenviarVerificacion(datos) {
  const { correo } = v.validarTodo({ correo: () => v.correo(datos.correo) });
  // Mismo mensaje exista o no la cuenta, para no revelar qué correos están registrados
  const mensaje = 'Si la cuenta existe y no está verificada, enviamos un código nuevo. El anterior ya no sirve.';

  const cuenta = await cuentas.buscarPorCorreo(correo);
  if (!cuenta || cuenta.verificada) return { mensaje };

  if (!(await enviarVerificacion(cuenta))) {
    throw new AppError(502, 'No se pudo enviar el correo de verificación. Intente de nuevo en unos minutos.');
  }
  return { mensaje };
}

async function login(datos) {
  const { correo, password } = v.validarTodo({
    correo: () => v.correo(datos.correo),
    password: () => {
      if (typeof datos.password !== 'string' || !datos.password) throw v.falla('password', 'password es obligatorio');
      return datos.password;
    }
  });

  const cuenta = await cuentas.buscarPorCorreo(correo);
  const claveCorrecta = Boolean(cuenta?.tienePassword) && (await seguridad.verificarPassword(password, cuenta.passwordHash));

  // Mismo mensaje si el correo no existe o la clave está mal
  if (!claveCorrecta) throw new AppError(401, 'Correo o contraseña incorrectos');
  if (!cuenta.verificada) throw new AppError(403, 'La cuenta no está verificada. Revise su correo o pida el reenvío.');

  return sesion(cuenta);
}

async function iniciarOAuth(proveedor) {
  const estrategia = crearEstrategia(proveedor);
  const state = seguridad.textoAleatorio(24);
  await oauth.guardarState(state, proveedor, MINUTOS_STATE);
  return estrategia.urlAutorizacion(state);
}

// Una sola cuenta por correo: si ya existe se vincula la identidad del proveedor
async function vincularCuenta(perfil) {
  const yaVinculada = await cuentas.buscarPorIdentidad(perfil.proveedor, perfil.proveedorId);
  if (yaVinculada) return yaVinculada;

  const correo = v.correo(perfil.correo);
  let cuenta = await cuentas.buscarPorCorreo(correo);
  if (cuenta && !cuenta.verificada) {
    await cuentas.marcarVerificadaPorProveedor(cuenta.id); // anula la contraseña de la cuenta sin verificar
  }
  if (!cuenta) {
    const nombre = (perfil.nombre || correo.split('@')[0]).slice(0, 100);
    cuenta = await cuentas.crear({ correo, nombre, verificada: true });
  }
  await cuentas.vincularIdentidad(cuenta.id, perfil.proveedor, perfil.proveedorId);
  return cuenta;
}

// Devuelve el código de un solo uso que la app cambiará por el JWT
async function completarOAuth(proveedor, { code, state, error }) {
  const estrategia = crearEstrategia(proveedor);

  if (error) throw new AppError(400, `Se canceló el inicio de sesión con ${estrategia.titulo}`);
  if (typeof state !== 'string' || !(await oauth.consumirState(state, proveedor))) {
    throw new AppError(400, 'El parámetro state no es válido o venció. Inicie sesión de nuevo.');
  }
  if (typeof code !== 'string' || !code) {
    throw new AppError(400, `${estrategia.titulo} no devolvió el código de autorización`);
  }

  const perfil = await estrategia.obtenerPerfil(code);
  if (!perfil.correo) {
    throw new AppError(400,
      `${estrategia.titulo} no entregó un correo electrónico. Autorice el permiso de correo o use otro método de ingreso.`);
  }

  const cuenta = await vincularCuenta(perfil);
  const codigo = seguridad.textoAleatorio(32);
  await oauth.guardarCodigo(seguridad.hashCodigo(codigo), cuenta.id, MINUTOS_CODIGO_OAUTH);
  return codigo;
}

async function canjearCodigoOAuth(datos) {
  const { codigo } = v.validarTodo({ codigo: () => v.texto(datos.codigo, 'codigo', 64) });
  const cuentaId = await oauth.consumirCodigo(seguridad.hashCodigo(codigo));
  if (!cuentaId) throw new AppError(401, 'El código no es válido, ya se usó o venció');
  return sesion(await cuentas.buscarPorId(cuentaId));
}

async function perfil(cuentaId) {
  const cuenta = await cuentas.buscarPorId(v.enteroPositivo(cuentaId, 'id'));
  if (!cuenta) throw new AppError(404, 'La cuenta ya no existe');
  return cuenta;
}

module.exports = {
  registrar,
  verificar,
  reenviarVerificacion,
  login,
  iniciarOAuth,
  completarOAuth,
  canjearCodigoOAuth,
  perfil,
  vincularCuenta
};
