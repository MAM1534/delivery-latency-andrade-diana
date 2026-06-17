const { connectionB } = require('../../config/db');
const mongoose = require('mongoose');

const repartidorSchema = new mongoose.Schema({
  nombre: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  telefono: { type: String },
  vehiculo: {
    tipo: { type: String },
    marca: { type: String },
    modelo: { type: String },
    placa: { type: String }
  },
  zona_cobertura: { type: [String], default: [] },
  calificacion: { type: Number, default: 5 },
  activo: { type: Boolean, default: true }
}, { timestamps: true });

repartidorSchema.index({ zona_cobertura: 1, activo: 1 });

module.exports = connectionB.model('RepartidorOpt', repartidorSchema, 'repartidores');
