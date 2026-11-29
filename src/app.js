const express = require('express');
const cors = require('cors');
const { corsOrigin } = require('./config/env');
const rutas = require('./routes/authRoutes');
const { rutaNoEncontrada, manejadorErrores } = require('./middleware/errorHandler');
require('./events/suscriptores'); // registra los observadores de eventos

const app = express();

app.use(cors({ origin: corsOrigin === '*' ? '*' : corsOrigin.split(',').map(o => o.trim()) }));
app.use(express.json({ limit: '100kb' }));

app.get('/', (req, res) => {
  res.json({ servicio: 'srv-autenticacion', estado: 'activo', fecha: new Date().toISOString() });
});

app.use('/api/auth', rutas);

app.use(rutaNoEncontrada);
app.use(manejadorErrores);

module.exports = app;
