const { connectionA } = require('../../config/db');
const mongoose = require('mongoose');

// En el Modelo B el historial de tracking va embebido dentro del pedido.
// Aqui en el Modelo A se separa en su propia coleccion, forzando lookup/consulta extra.
const trackingSchema = new mongoose.Schema({
  id_pedido: { type: mongoose.Schema.Types.ObjectId, ref: 'Pedido', required: true },
  estado: { type: String, required: true },
  timestamp: { type: Date, required: true }
}, { timestamps: true });

trackingSchema.index({ id_pedido: 1, timestamp: 1 });

module.exports = connectionA.model('Tracking', trackingSchema, 'tracking');
