const { connectionB } = require('../../config/db');
const mongoose = require('mongoose');

const menuSchema = new mongoose.Schema({
  restaurante_id: { type: mongoose.Schema.Types.ObjectId, ref: 'RestauranteOpt', required: true },
  nombre: { type: String, required: true },
  descripcion: { type: String },
  precio: { type: Number, required: true },
  categoria_menu: { type: String, required: true },
  ingredientes: { type: [String], default: [] },
  disponible: { type: Boolean, default: true }
}, { timestamps: true });

menuSchema.index({ restaurante_id: 1, disponible: 1 });

module.exports = connectionB.model('MenuOpt', menuSchema, 'menu');
