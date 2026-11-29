const express = require('express');
const cors = require('cors');
const { corsOrigin } = require('./config/env');
const rutas = require('./routes/reporteRoutes');
const { rutaNoEncontrada, manejadorErrores } = require('./middleware/errorHandler');

const app = express();

app.use(cors({
  origin: corsOrigin === '*' ? '*' : corsOrigin.split(',').map(o => o.trim()),
  exposedHeaders: ['Content-Disposition'] // para que la app pueda leer el nombre del archivo
}));

app.get('/', (req, res) => {
  res.json({ servicio: 'srv-reportes', estado: 'activo', fecha: new Date().toISOString() });
});

app.use('/api/reportes', rutas);

app.use(rutaNoEncontrada);
app.use(manejadorErrores);

module.exports = app;
