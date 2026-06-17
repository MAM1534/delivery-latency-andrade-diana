const { connectionA } = require('../../config/db');
const mongoose = require('mongoose');

const vehiculoSchema = new mongoose.Schema({
  id_repartidor: { type: mongoose.Schema.Types.ObjectId, ref: 'Repartidor', required: true },
  tipo: { type: String },
  marca: { type: String },
  modelo: { type: String },
  placa: { type: String }
}, { timestamps: true });

vehiculoSchema.index({ id_repartidor: 1 });

module.exports = connectionA.model('Vehiculo', vehiculoSchema, 'vehiculos');
