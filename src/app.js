const express = require('express');
require('dotenv').config();

const app = express();
app.use(express.json());

// Rutas del Modelo A (referenciado)
app.use('/api/a', require('./routes/modeloA/lectura'));
app.use('/api/a', require('./routes/modeloA/escritura'));

// Rutas del Modelo B (optimizado)
app.use('/api/b', require('./routes/modeloB/lectura'));
app.use('/api/b', require('./routes/modeloB/escritura'));

app.get('/', (req, res) => {
  res.json({ mensaje: 'API de comparacion de latencia - Modelo A vs Modelo B (Delivery de comida)' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});
