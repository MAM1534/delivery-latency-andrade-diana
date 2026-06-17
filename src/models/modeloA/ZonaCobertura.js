const { connectionA } = require('../../config/db');
const mongoose = require('mongoose');

// Relacion muchos-a-muchos entre repartidores y zonas, separada en su propia coleccion
// (en el Modelo B es un simple arreglo de strings embebido).
const zonaCoberturaSchema = new mongoose.Schema({
  id_repartidor: { type: mongoose.Schema.Types.ObjectId, ref: 'Repartidor', required: true },
  zona: { type: String, required: true }
}, { timestamps: true });

zonaCoberturaSchema.index({ id_repartidor: 1, zona: 1 });

module.exports = connectionA.model('ZonaCobertura', zonaCoberturaSchema, 'zonas_cobertura');
