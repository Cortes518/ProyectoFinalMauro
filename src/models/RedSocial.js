// Clase del dominio: red social (Facebook, Instagram...).
const v = require('../utils/validar');

class RedSocial {
  #id = null;
  #nombre = null;
  #url = null;

  static desdeDatos(datos) {
    return v.asignar(new RedSocial(), { nombre: datos.nombre, url: datos.url });
  }

  static desdeFila(fila) {
    const red = new RedSocial();
    red.id = fila.id;
    red.#nombre = fila.nombre;
    red.#url = fila.url;
    return red;
  }

  get id() { return this.#id; }
  set id(valor) { this.#id = v.enteroPositivo(valor, 'id'); }

  get nombre() { return this.#nombre; }
  set nombre(valor) { this.#nombre = v.texto(valor, 'nombre', 45); }

  get url() { return this.#url; }
  set url(valor) { this.#url = v.url(valor, 'url', 255); }

  toJSON() {
    return { id: this.#id, nombre: this.#nombre, url: this.#url };
  }
}

module.exports = RedSocial;
