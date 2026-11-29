// Clase del dominio: una persona registrada (tabla usuario).
// Campos privados (#) con setters que validan: ningún objeto puede tener datos inválidos.
// edad y estado NO tienen setter público: la edad se calcula y el estado lo controla el servidor.
const v = require('../utils/validar');

class Usuario {
  #id = null;
  #primerNombre = null;
  #segundoNombre = null;
  #primerApellido = null;
  #segundoApellido = null;
  #fechaNacimiento = null; // "AAAA-MM-DD"
  #ciudadDomicilio = null;
  #estado = 1;
  #telefonos = [];
  #perfilesSociales = [];

  // Crea la persona con los datos que envía el cliente (ignora edad, estado e id)
  static desdeDatos(datos) {
    return v.asignar(new Usuario(), {
      primerNombre: datos.primerNombre,
      segundoNombre: datos.segundoNombre,
      primerApellido: datos.primerApellido,
      segundoApellido: datos.segundoApellido,
      fechaNacimiento: datos.fechaNacimiento,
      ciudadDomicilio: datos.ciudadDomicilio
    });
  }

  static desdeFila(fila) {
    const usuario = new Usuario();
    usuario.id = fila.id;
    usuario.primerNombre = fila.primer_nombre;
    usuario.segundoNombre = fila.segundo_nombre;
    usuario.primerApellido = fila.primer_apellido;
    usuario.segundoApellido = fila.segundo_apellido;
    usuario.#fechaNacimiento = fila.fecha_nacimiento;
    usuario.ciudadDomicilio = fila.ciudad_domicilio;
    usuario.#estado = fila.estado;
    return usuario;
  }

  get id() { return this.#id; }
  set id(valor) { this.#id = v.enteroPositivo(valor, 'id'); }

  get primerNombre() { return this.#primerNombre; }
  set primerNombre(valor) { this.#primerNombre = v.texto(valor, 'primerNombre', 45); }

  get segundoNombre() { return this.#segundoNombre; }
  set segundoNombre(valor) { this.#segundoNombre = v.texto(valor, 'segundoNombre', 45, { requerido: false }); }

  get primerApellido() { return this.#primerApellido; }
  set primerApellido(valor) { this.#primerApellido = v.texto(valor, 'primerApellido', 45); }

  get segundoApellido() { return this.#segundoApellido; }
  set segundoApellido(valor) { this.#segundoApellido = v.texto(valor, 'segundoApellido', 45, { requerido: false }); }

  get fechaNacimiento() { return this.#fechaNacimiento; }
  set fechaNacimiento(valor) { this.#fechaNacimiento = v.fechaPasada(valor, 'fechaNacimiento'); }

  get ciudadDomicilio() { return this.#ciudadDomicilio; }
  set ciudadDomicilio(valor) { this.#ciudadDomicilio = v.texto(valor, 'ciudadDomicilio', 45); }

  get estado() { return this.#estado; }

  // Años cumplidos a la fecha de hoy en Colombia
  get edad() {
    if (!this.#fechaNacimiento) return null;
    const [anio, mes, dia] = this.#fechaNacimiento.split('-').map(Number);
    const [hoyAnio, hoyMes, hoyDia] = v.hoy().split('-').map(Number);
    const yaCumplio = hoyMes > mes || (hoyMes === mes && hoyDia >= dia);
    return hoyAnio - anio - (yaCumplio ? 0 : 1);
  }

  get nombreCompleto() {
    return [this.#primerNombre, this.#segundoNombre, this.#primerApellido, this.#segundoApellido]
      .filter(Boolean)
      .join(' ');
  }

  get telefonos() { return [...this.#telefonos]; }
  get perfilesSociales() { return [...this.#perfilesSociales]; }

  agregarTelefono(telefono) { this.#telefonos.push(telefono); }
  agregarPerfilSocial(perfil) { this.#perfilesSociales.push(perfil); }

  toJSON() {
    return {
      id: this.#id,
      primerNombre: this.#primerNombre,
      segundoNombre: this.#segundoNombre,
      primerApellido: this.#primerApellido,
      segundoApellido: this.#segundoApellido,
      nombreCompleto: this.nombreCompleto,
      fechaNacimiento: this.#fechaNacimiento,
      edad: this.edad,
      ciudadDomicilio: this.#ciudadDomicilio,
      estado: this.#estado,
      telefonos: this.#telefonos.map(t => t.toJSON()),
      perfilesSociales: this.#perfilesSociales.map(p => p.toJSON())
    };
  }
}

module.exports = Usuario;
