// Clase del dominio: perfil de una persona en una red social (relación N:M).
// La llave es (redSocialId, usuarioId): una persona tiene máximo un perfil por red.
const v = require('../utils/validar');

class PerfilSocial {
  #redSocialId = null;
  #usuarioId = null;
  #urlPerfil = null;
  #redSocialNombre = null; // solo lectura, viene de la tabla red_social

  static desdeDatos(datos) {
    return v.asignar(new PerfilSocial(), {
      redSocialId: datos.redSocialId,
      usuarioId: datos.usuarioId,
      urlPerfil: datos.urlPerfil
    });
  }

  static desdeFila(fila) {
    const perfil = new PerfilSocial();
    perfil.redSocialId = fila.red_social_id;
    perfil.usuarioId = fila.usuario_id;
    perfil.#urlPerfil = fila.url_perfil;
    perfil.#redSocialNombre = fila.red_social_nombre ?? null;
    return perfil;
  }

  get redSocialId() { return this.#redSocialId; }
  set redSocialId(valor) { this.#redSocialId = v.enteroPositivo(valor, 'redSocialId'); }

  get usuarioId() { return this.#usuarioId; }
  set usuarioId(valor) { this.#usuarioId = v.enteroPositivo(valor, 'usuarioId'); }

  get urlPerfil() { return this.#urlPerfil; }
  set urlPerfil(valor) { this.#urlPerfil = v.url(valor, 'urlPerfil', 255); }

  get redSocialNombre() { return this.#redSocialNombre; }

  toJSON() {
    return {
      redSocialId: this.#redSocialId,
      usuarioId: this.#usuarioId,
      redSocialNombre: this.#redSocialNombre,
      urlPerfil: this.#urlPerfil
    };
  }
}

module.exports = PerfilSocial;
