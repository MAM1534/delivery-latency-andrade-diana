const { connectionA } = require('../../config/db');
const mongoose = require('mongoose');

// Los ingredientes se separan en su propia coleccion para forzar otro lookup
// (en el Modelo B van como arreglo embebido dentro de cada platillo del menu).
const ingredienteSchema = new mongoose.Schema({
  id_menu: { type: mongoose.Schema.Types.ObjectId, ref: 'Menu', required: true },
  nombre_ingrediente: { type: String, required: true }
}, { timestamps: true });

ingredienteSchema.index({ id_menu: 1 });

module.exports = connectionA.model('Ingrediente', ingredienteSchema, 'ingredientes');
