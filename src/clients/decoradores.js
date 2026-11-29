// Patrón Decorator: cada función recibe una función async y devuelve otra con la MISMA
// firma, pero con un comportamiento extra. Se pueden apilar sin modificar la original:
//   conRegistroDeTiempo('gestion', conReintentos(pedirPersonas))

// Agrega reintentos con una espera entre uno y otro
function conReintentos(fn, { intentos = 2, esperaMs = 1500, reintentarSi = () => true } = {}) {
  return async (...args) => {
    for (let intento = 1; ; intento++) {
      try {
        return await fn(...args);
      } catch (error) {
        if (intento >= intentos || !reintentarSi(error)) throw error;
        console.warn(`Intento ${intento} falló (${error.message}); reintentando...`);
        await new Promise(resolver => setTimeout(resolver, esperaMs));
      }
    }
  };
}

// Registra en la consola cuánto tardó cada llamada (también si falló)
function conRegistroDeTiempo(nombre, fn) {
  return async (...args) => {
    const inicio = Date.now();
    try {
      return await fn(...args);
    } finally {
      console.log(`[${nombre}] ${Date.now() - inicio} ms`);
    }
  };
}

module.exports = { conReintentos, conRegistroDeTiempo };
