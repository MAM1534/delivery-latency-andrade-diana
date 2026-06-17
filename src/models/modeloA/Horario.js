const { connectionA } = require('../../config/db');
const mongoose = require('mongoose');

// El horario se separa del restaurante para forzar otro lookup en la lectura de detalle.
const horarioSchema = new mongoose.Schema({
  id_restaurante: { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurante', required: true },
  lunes_viernes: { type: String },
  sabado_domingo: { type: String }
}, { timestamps: true });

horarioSchema.index({ id_restaurante: 1 });

module.exports = connectionA.model('Horario', horarioSchema, 'horarios');
