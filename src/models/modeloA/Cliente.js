const { connectionA } = require('../../config/db');
const mongoose = require('mongoose');

const clienteSchema = new mongoose.Schema({
  nombre: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  telefono: { type: String },
  metodo_pago_preferido: { type: String }
}, { timestamps: true });

module.exports = connectionA.model('Cliente', clienteSchema, 'clientes');
