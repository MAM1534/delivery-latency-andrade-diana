const { connectionA } = require('../../config/db');
const mongoose = require('mongoose');

// En el Modelo A las direcciones se separan en su propia coleccion (referenciada),
// a diferencia del Modelo B donde van embebidas dentro del cliente.
const direccionSchema = new mongoose.Schema({
  id_cliente: { type: mongoose.Schema.Types.ObjectId, ref: 'Cliente', required: true },
  alias: { type: String, required: true },
  calle: { type: String, required: true },
  colonia: { type: String, required: true },
  predeterminada: { type: Boolean, default: false }
}, { timestamps: true });

direccionSchema.index({ id_cliente: 1 });

module.exports = connectionA.model('Direccion', direccionSchema, 'direcciones');
