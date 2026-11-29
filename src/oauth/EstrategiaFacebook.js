// Estrategia concreta: OAuth 2.0 (Authorization Code) con Facebook.
const EstrategiaOAuth = require('./EstrategiaOAuth');
const { facebook } = require('../config/env');

const GRAPH = 'https://graph.facebook.com/v21.0';

class EstrategiaFacebook extends EstrategiaOAuth {
  constructor() {
    super('facebook', 'Facebook', facebook);
  }

  urlAutorizacion(state) {
    const parametros = new URLSearchParams({
      client_id: this.credenciales.clientId,
      redirect_uri: this.redirectUri,
      response_type: 'code',
      scope: 'email,public_profile',
      state
    });
    return `https://www.facebook.com/v21.0/dialog/oauth?${parametros}`;
  }

  async cambiarCodigoPorToken(code) {
    const parametros = new URLSearchParams({
      client_id: this.credenciales.clientId,
      client_secret: this.credenciales.clientSecret,
      redirect_uri: this.redirectUri,
      code
    });
    const datos = await this.pedirJson(`${GRAPH}/oauth/access_token?${parametros}`);
    return datos.access_token;
  }

  pedirPerfil(accessToken) {
    const parametros = new URLSearchParams({ fields: 'id,name,email', access_token: accessToken });
    return this.pedirJson(`${GRAPH}/me?${parametros}`);
  }

  // Adapter: { id, name, email? } -> formato común.
  // Facebook no entrega email si la cuenta se creó con teléfono o si la persona lo negó.
  adaptarPerfil(crudo) {
    return {
      proveedor: this.nombre,
      proveedorId: String(crudo.id),
      correo: crudo.email || null,
      nombre: crudo.name || null
    };
  }
}

module.exports = EstrategiaFacebook;
