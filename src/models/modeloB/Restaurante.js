const { connectionB } = require('../../config/db');
const mongoose = require('mongoose');

const restauranteSchema = new mongoose.Schema({
  nombre: { type: String, required: true },
  categoria: { type: String, required: true },
  zona: { type: String, required: true },
  telefono: { type: String },
  horario: {
    lunes_viernes: { type: String },
    sabado_domingo: { type: String }
  },
  activo: { type: Boolean, default: true },
  calificacion_promedio: { type: Number, default: 0 }
}, { timestamps: true });

restauranteSchema.index({ zona: 1, categoria: 1 });

module.exports = connectionB.model('RestauranteOpt', restauranteSchema, 'restaurantes');
