// Clase del dominio: teléfono de una persona (relación 1:N con usuario).
const v = require('../utils/validar');

class Telefono {
  #id = null;
  #numeroTelefono = null;
  #tipoTelefono = null;
  #usuarioId = null;
  #activo = 1;

  static desdeDatos(datos) {
    return v.asignar(new Telefono(), {
      numeroTelefono: datos.numeroTelefono,
      tipoTelefono: datos.tipoTelefono,
      usuarioId: datos.usuarioId,
      activo: datos.activo ?? 1
    });
  }

  static desdeFila(fila) {
    const telefono = new Telefono();
    telefono.id = fila.id;
    telefono.#numeroTelefono = fila.numero_telefono;
    telefono.#tipoTelefono = fila.tipo_telefono;
    telefono.usuarioId = fila.usuario_id;
    telefono.activo = fila.activo;
    return telefono;
  }

  get id() { return this.#id; }
  set id(valor) { this.#id = v.enteroPositivo(valor, 'id'); }

  get numeroTelefono() { return this.#numeroTelefono; }
  set numeroTelefono(valor) { this.#numeroTelefono = v.numeroTelefono(valor, 'numeroTelefono'); }

  get tipoTelefono() { return this.#tipoTelefono; }
  set tipoTelefono(valor) { this.#tipoTelefono = v.tipoTelefono(valor, 'tipoTelefono'); }

  get usuarioId() { return this.#usuarioId; }
  set usuarioId(valor) { this.#usuarioId = v.enteroPositivo(valor, 'usuarioId'); }

  get activo() { return this.#activo; }
  set activo(valor) { this.#activo = v.indicador(valor, 'activo'); }

  toJSON() {
    return {
      id: this.#id,
      numeroTelefono: this.#numeroTelefono,
      tipoTelefono: this.#tipoTelefono,
      usuarioId: this.#usuarioId,
      activo: this.#activo
    };
  }
}

module.exports = Telefono;
