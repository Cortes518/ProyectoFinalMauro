const app = require('./app');
const { port } = require('./config/env');

// Un error que se escape no debe tumbar el servicio: se registra y se sigue atendiendo
process.on('unhandledRejection', error => console.error('Promesa rechazada sin manejar:', error));

// En Vercel la plataforma importa la app; en Render y en local se abre el puerto
if (!process.env.VERCEL) {
  app.listen(port, () => console.log(`srv-autenticacion escuchando en el puerto ${port}`));
}

module.exports = app;
