// Patrón Strategy: cada proveedor (Google, Facebook) es una estrategia con la misma
// interfaz. El servicio y el controlador usan la estrategia sin saber cuál es:
//   urlAutorizacion(state) -> dirección a la que se redirige al usuario
//   obtenerPerfil(code)    -> perfil normalizado { proveedor, proveedorId, correo, nombre }
//
// Patrón Adapter: cada estrategia implementa adaptarPerfil(), que convierte la respuesta
// propia del proveedor (Google entrega "sub", Facebook entrega "id"...) al mismo formato.
const AppError = require('../utils/AppError');
const { publicUrl } = require('../config/env');

const TIEMPO_ESPERA_MS = 10_000;

class EstrategiaOAuth {
  constructor(nombre, titulo, credenciales) {
    this.nombre = nombre; // 'google' | 'facebook'
    this.titulo = titulo; // 'Google' | 'Facebook'
    this.credenciales = credenciales;
  }

  get configurada() {
    return Boolean(this.credenciales.clientId && this.credenciales.clientSecret);
  }

  get redirectUri() {
    return `${publicUrl}/api/auth/${this.nombre}/callback`;
  }

  async obtenerPerfil(code) {
    let crudo;
    try {
      const accessToken = await this.cambiarCodigoPorToken(code);
      crudo = await this.pedirPerfil(accessToken);
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError(502, `No se pudo completar el inicio de sesión con ${this.titulo}`, [], error);
    }
    return this.adaptarPerfil(crudo);
  }

  // fetch con tiempo de espera: si el proveedor no responde, no se queda colgado
  async pedirJson(url, opciones = {}) {
    const respuesta = await fetch(url, { ...opciones, signal: AbortSignal.timeout(TIEMPO_ESPERA_MS) });
    const datos = await respuesta.json().catch(() => ({}));
    if (!respuesta.ok) {
      throw new AppError(401, `${this.titulo} rechazó el inicio de sesión. Intente de nuevo.`, [],
        new Error(`${this.titulo} respondió ${respuesta.status}: ${JSON.stringify(datos)}`));
    }
    return datos;
  }

  /* Métodos que implementa cada estrategia concreta */
  urlAutorizacion() { throw new Error('No implementado'); }
  cambiarCodigoPorToken() { throw new Error('No implementado'); }
  pedirPerfil() { throw new Error('No implementado'); }
  adaptarPerfil() { throw new Error('No implementado'); }
}

module.exports = EstrategiaOAuth;
