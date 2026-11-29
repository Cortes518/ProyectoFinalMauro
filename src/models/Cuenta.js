// Clase del dominio: una cuenta que inicia sesión.
// Campos privados (#): nadie de fuera puede leer el hash ni marcarla como verificada.
// toJSON() decide qué sale en las respuestas (nunca la contraseña ni el hash).
const { correo, texto, enteroPositivo } = require('../utils/validar');

class Cuenta {
  #id = null;
  #correo = null;
  #nombre = null;
  #passwordHash = null;
  #verificada = false;
  #proveedores = [];

  static desdeFila(fila) {
    const cuenta = new Cuenta();
    cuenta.id = fila.id;
    cuenta.correo = fila.correo;
    cuenta.nombre = fila.nombre;
    cuenta.#passwordHash = fila.password_hash;
    cuenta.#verificada = fila.verificada;
    cuenta.#proveedores = fila.proveedores || [];
    return cuenta;
  }

  get id() { return this.#id; }
  set id(valor) { this.#id = enteroPositivo(valor, 'id'); }

  get correo() { return this.#correo; }
  set correo(valor) { this.#correo = correo(valor); }

  get nombre() { return this.#nombre; }
  set nombre(valor) { this.#nombre = texto(valor, 'nombre', 100); }

  get verificada() { return this.#verificada; }

  // El hash solo se consulta para comparar; no hay setter público
  get passwordHash() { return this.#passwordHash; }

  get tienePassword() { return Boolean(this.#passwordHash); }

  toJSON() {
    return {
      id: this.#id,
      correo: this.#correo,
      nombre: this.#nombre,
      verificada: this.#verificada,
      proveedores: this.#proveedores
    };
  }
}

module.exports = Cuenta;
