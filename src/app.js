const express = require('express');
const cors = require('cors');
const { corsOrigin } = require('./config/env');
const rutas = require('./routes');
const { rutaNoEncontrada, manejadorErrores } = require('./middleware/errorHandler');

const app = express();

app.use(cors({ origin: corsOrigin === '*' ? '*' : corsOrigin.split(',').map(o => o.trim()) }));
app.use(express.json({ limit: '100kb' }));

app.get('/', (req, res) => {
  res.json({ servicio: 'srv-gestion', estado: 'activo', fecha: new Date().toISOString() });
});

app.use('/api', rutas);

app.use(rutaNoEncontrada);
app.use(manejadorErrores);

module.exports = app;
