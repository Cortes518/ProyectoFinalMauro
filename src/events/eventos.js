// Patrón Observer (implementación propia).
// El servicio de autenticación solo "avisa" que se pidió una verificación; quien envía el
// correo es un observador suscrito. Así se pueden agregar reacciones (auditoría, métricas)
// sin tocar authService.
class Eventos {
  #observadores = new Map();

  suscribir(evento, observador) {
    if (!this.#observadores.has(evento)) this.#observadores.set(evento, []);
    this.#observadores.get(evento).push(observador);
  }

  // Avisa a todos los observadores. Si uno falla, se registra y se sigue con los demás:
  // un correo que no sale no debe tumbar el registro. Devuelve true si todos funcionaron.
  async emitir(evento, datos) {
    let todosBien = true;
    for (const observador of this.#observadores.get(evento) || []) {
      try {
        await observador(datos);
      } catch (error) {
        todosBien = false;
        console.error(`Falló un observador del evento "${evento}":`, error?.text || error?.message || error);
      }
    }
    return todosBien;
  }
}

// Una sola instancia compartida por toda la aplicación
module.exports = new Eventos();
