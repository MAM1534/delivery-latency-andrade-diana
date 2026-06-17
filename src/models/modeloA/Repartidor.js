const { connectionA } = require('../../config/db');
const mongoose = require('mongoose');

const repartidorSchema = new mongoose.Schema({
  nombre: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  telefono: { type: String },
  calificacion: { type: Number, default: 5 },
  activo: { type: Boolean, default: true }
}, { timestamps: true });

module.exports = connectionA.model('Repartidor', repartidorSchema, 'repartidores');
