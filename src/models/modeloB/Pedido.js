const { connectionB } = require('../../config/db');
const mongoose = require('mongoose');

const itemPedidoSchema = new mongoose.Schema({
  producto_id: { type: mongoose.Schema.Types.ObjectId, ref: 'MenuOpt', required: true },
  nombre_producto: { type: String, required: true }, // snapshot: evita lookup a menu para mostrar el pedido
  cantidad: { type: Number, required: true },
  precio_unitario: { type: Number, required: true }, // snapshot: precio al momento de la compra
  subtotal: { type: Number, required: true }
}, { _id: false });

const trackingSchema = new mongoose.Schema({
  estado: { type: String, required: true },
  timestamp: { type: Date, required: true }
}, { _id: false });

const direccionEntregaSchema = new mongoose.Schema({
  calle: { type: String, required: true },
  colonia: { type: String, required: true },
  zona: { type: String, required: true }
}, { _id: false });

const pedidoSchema = new mongoose.Schema({
  numero_pedido: { type: String, required: true, unique: true },
  cliente_id: { type: mongoose.Schema.Types.ObjectId, ref: 'ClienteOpt', required: true },
  restaurante_id: { type: mongoose.Schema.Types.ObjectId, ref: 'RestauranteOpt', required: true },
  repartidor_id: { type: mongoose.Schema.Types.ObjectId, ref: 'RepartidorOpt', required: true },
  direccion_entrega: { type: direccionEntregaSchema, required: true },
  items_pedido: { type: [itemPedidoSchema], required: true }, // embebido: evita N lookups a menu
  total: { type: Number, required: true },
  estado_actual: { type: String, required: true, default: 'Recibido' },
  tracking: { type: [trackingSchema], default: [] }, // embebido: evita join a coleccion de tracking
  metodo_pago: { type: String, required: true },
  fecha_pedido: { type: Date, required: true, default: Date.now }
}, { timestamps: true });

pedidoSchema.index({ cliente_id: 1, fecha_pedido: 1 });
pedidoSchema.index({ restaurante_id: 1, fecha_pedido: 1 });
pedidoSchema.index({ repartidor_id: 1, estado_actual: 1 });

module.exports = connectionB.model('PedidoOpt', pedidoSchema, 'pedidos');
