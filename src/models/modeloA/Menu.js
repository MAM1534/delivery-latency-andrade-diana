const { connectionA } = require('../../config/db');
const mongoose = require('mongoose');

const menuSchema = new mongoose.Schema({
  restaurante_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurante', required: true },
  nombre: { type: String, required: true },
  descripcion: { type: String },
  precio: { type: Number, required: true },
  categoria_menu: { type: String, required: true },
  disponible: { type: Boolean, default: true }
}, { timestamps: true });

module.exports = connectionA.model('Menu', menuSchema, 'menu');
