// Estrategia concreta: OAuth 2.0 (Authorization Code) con Google.
const EstrategiaOAuth = require('./EstrategiaOAuth');
const { google } = require('../config/env');

class EstrategiaGoogle extends EstrategiaOAuth {
  constructor() {
    super('google', 'Google', google);
  }

  urlAutorizacion(state) {
    const parametros = new URLSearchParams({
      client_id: this.credenciales.clientId,
      redirect_uri: this.redirectUri,
      response_type: 'code',
      scope: 'openid email profile',
      state,
      prompt: 'select_account'
    });
    return `https://accounts.google.com/o/oauth2/v2/auth?${parametros}`;
  }

  async cambiarCodigoPorToken(code) {
    const datos = await this.pedirJson('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: this.credenciales.clientId,
        client_secret: this.credenciales.clientSecret,
        redirect_uri: this.redirectUri,
        grant_type: 'authorization_code'
      })
    });
    return datos.access_token;
  }

  pedirPerfil(accessToken) {
    return this.pedirJson('https://openidconnect.googleapis.com/v1/userinfo', {
      headers: { Authorization: `Bearer ${accessToken}` }
    });
  }

  // Adapter: { sub, email, email_verified, name } -> formato común
  adaptarPerfil(crudo) {
    return {
      proveedor: this.nombre,
      proveedorId: String(crudo.sub),
      correo: crudo.email && crudo.email_verified ? crudo.email : null,
      nombre: crudo.name || crudo.given_name || null
    };
  }
}

module.exports = EstrategiaGoogle;
