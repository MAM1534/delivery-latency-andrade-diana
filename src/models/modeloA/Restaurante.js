const { connectionA } = require('../../config/db');
const mongoose = require('mongoose');

const restauranteSchema = new mongoose.Schema({
  nombre: { type: String, required: true },
  categoria: { type: String, required: true },
  zona: { type: String, required: true },
  telefono: { type: String },
  activo: { type: Boolean, default: true },
  calificacion_promedio: { type: Number, default: 0 }
}, { timestamps: true });

module.exports = connectionA.model('Restaurante', restauranteSchema, 'restaurantes');
