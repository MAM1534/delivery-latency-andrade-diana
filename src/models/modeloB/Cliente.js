const { connectionB } = require('../../config/db');
const mongoose = require('mongoose');

const direccionSchema = new mongoose.Schema({
  alias: { type: String, required: true },
  calle: { type: String, required: true },
  colonia: { type: String, required: true },
  predeterminada: { type: Boolean, default: false }
}, { _id: false });

const clienteSchema = new mongoose.Schema({
  nombre: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  telefono: { type: String },
  direcciones: { type: [direccionSchema], default: [] },
  preferencias: {
    categorias_favoritas: { type: [String], default: [] },
    metodo_pago_preferido: { type: String }
  },
  activo: { type: Boolean, default: true }
}, { timestamps: true });

module.exports = connectionB.model('ClienteOpt', clienteSchema, 'clientes');
