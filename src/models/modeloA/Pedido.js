const { connectionA } = require('../../config/db');
const mongoose = require('mongoose');

// A diferencia del Modelo B, aqui NO se guarda nombre_producto ni precio_unitario
// como snapshot: hay que hacer lookup a Menu cada vez que se quiere mostrar el pedido.
const pedidoSchema = new mongoose.Schema({
  numero_pedido: { type: String, required: true, unique: true },
  cliente_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Cliente', required: true },
  restaurante_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurante', required: true },
  repartidor_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Repartidor', required: true },
  id_direccion_entrega: { type: mongoose.Schema.Types.ObjectId, ref: 'Direccion', required: true },
  total: { type: Number, required: true },
  estado_actual: { type: String, required: true, default: 'Recibido' },
  metodo_pago: { type: String, required: true },
  fecha_pedido: { type: Date, required: true, default: Date.now }
}, { timestamps: true });

pedidoSchema.index({ cliente_id: 1, fecha_pedido: 1 });
pedidoSchema.index({ restaurante_id: 1, fecha_pedido: 1 });
pedidoSchema.index({ repartidor_id: 1, estado_actual: 1 });

module.exports = connectionA.model('Pedido', pedidoSchema, 'pedidos');
