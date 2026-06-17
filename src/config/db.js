const mongoose = require('mongoose');
require('dotenv').config();

// Usamos dos conexiones independientes de Mongoose, una por cada modelo,
// para que ambas bases de datos puedan coexistir y compararse sin mezclarse.

const connectionA = mongoose.createConnection(process.env.MONGO_URI_A);
const connectionB = mongoose.createConnection(process.env.MONGO_URI_B);

connectionA.on('connected', () => console.log('Conectado a MongoDB - Modelo A (referenciado)'));
connectionB.on('connected', () => console.log('Conectado a MongoDB - Modelo B (optimizado)'));

connectionA.on('error', (err) => console.error('Error de conexion Modelo A:', err.message));
connectionB.on('error', (err) => console.error('Error de conexion Modelo B:', err.message));

module.exports = { connectionA, connectionB };
