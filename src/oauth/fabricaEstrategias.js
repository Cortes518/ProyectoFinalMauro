// Patrón Factory Method: entrega la estrategia OAuth según el proveedor pedido en la ruta.
// Para agregar otro proveedor basta con una clase nueva y una línea aquí.
const AppError = require('../utils/AppError');
const EstrategiaGoogle = require('./EstrategiaGoogle');
const EstrategiaFacebook = require('./EstrategiaFacebook');

const estrategias = {
  google: new EstrategiaGoogle(),
  facebook: new EstrategiaFacebook()
};

function crearEstrategia(proveedor) {
  const estrategia = estrategias[proveedor];
  if (!estrategia) throw new AppError(404, `Proveedor no soportado: ${proveedor}`);
  if (!estrategia.configurada) {
    throw new AppError(503, `El inicio de sesión con ${estrategia.titulo} no está configurado en el servidor`);
  }
  return estrategia;
}

module.exports = { crearEstrategia, proveedores: Object.keys(estrategias) };
