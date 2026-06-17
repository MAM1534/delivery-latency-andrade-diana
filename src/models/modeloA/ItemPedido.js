const { connectionA } = require('../../config/db');
const mongoose = require('mongoose');

// En el Modelo A cada item de pedido vive en su propia coleccion y NO guarda
// nombre_producto ni precio_unitario: hay que ir a Menu para obtenerlos.
const itemPedidoSchema = new mongoose.Schema({
  id_pedido: { type: mongoose.Schema.Types.ObjectId, ref: 'Pedido', required: true },
  producto_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Menu', required: true },
  cantidad: { type: Number, required: true }
}, { timestamps: true });

itemPedidoSchema.index({ id_pedido: 1 });
itemPedidoSchema.index({ producto_id: 1 });

module.exports = connectionA.model('ItemPedido', itemPedidoSchema, 'items_pedido');
