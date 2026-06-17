const express = require('express');
const router = express.Router();

const Restaurante = require('../../models/modeloA/Restaurante');
const Horario = require('../../models/modeloA/Horario');
const Menu = require('../../models/modeloA/Menu');
const Ingrediente = require('../../models/modeloA/Ingrediente');
const Pedido = require('../../models/modeloA/Pedido');
const ItemPedido = require('../../models/modeloA/ItemPedido');
const Tracking = require('../../models/modeloA/Tracking');
const Cliente = require('../../models/modeloA/Cliente');
const Direccion = require('../../models/modeloA/Direccion');
const Repartidor = require('../../models/modeloA/Repartidor');
const Vehiculo = require('../../models/modeloA/Vehiculo');

// R1: GET /api/a/restaurantes - Listar restaurantes basicos
router.get('/restaurantes', async (req, res) => {
  try {
    const restaurantes = await Restaurante.find().limit(50).lean();
    res.json(restaurantes);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// R2: GET /api/a/restaurantes/:id/detalle - Restaurante + horario + menu + ingredientes
router.get('/restaurantes/:id/detalle', async (req, res) => {
  try {
    const restaurante = await Restaurante.findById(req.params.id).lean();
    if (!restaurante) return res.status(404).json({ error: 'No encontrado' });

    const horario = await Horario.findOne({ id_restaurante: req.params.id }).lean();
    const menuItems = await Menu.find({ restaurante_id: req.params.id }).lean();

    const menuConIngredientes = await Promise.all(
      menuItems.map(async (item) => {
        const ingredientes = await Ingrediente.find({ id_menu: item._id }).lean();
        return { ...item, ingredientes: ingredientes.map(i => i.nombre_ingrediente) };
      })
    );

    res.json({ ...restaurante, horario, menu: menuConIngredientes });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// R3: GET /api/a/pedidos/:id/detalle - Pedido completo con items y tracking (varios lookups)
router.get('/pedidos/:id/detalle', async (req, res) => {
  try {
    const pedido = await Pedido.findById(req.params.id).lean();
    if (!pedido) return res.status(404).json({ error: 'No encontrado' });

    const cliente = await Cliente.findById(pedido.cliente_id).lean();
    const direccion = await Direccion.findById(pedido.id_direccion_entrega).lean();
    const repartidor = await Repartidor.findById(pedido.repartidor_id).lean();

    const items = await ItemPedido.find({ id_pedido: pedido._id }).lean();
    const itemsConDetalle = await Promise.all(
      items.map(async (item) => {
        const producto = await Menu.findById(item.producto_id).lean();
        return {
          ...item,
          nombre_producto: producto ? producto.nombre : null,
          precio_unitario: producto ? producto.precio : null
        };
      })
    );

    const tracking = await Tracking.find({ id_pedido: pedido._id }).sort({ timestamp: 1 }).lean();

    res.json({ ...pedido, cliente, direccion, repartidor, items: itemsConDetalle, tracking });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// R4: GET /api/a/clientes/:id/pedidos - Historial de pedidos de un cliente
router.get('/clientes/:id/pedidos', async (req, res) => {
  try {
    const pedidos = await Pedido.find({ cliente_id: req.params.id }).sort({ fecha_pedido: -1 }).lean();

    const pedidosConRestaurante = await Promise.all(
      pedidos.map(async (pedido) => {
        const restaurante = await Restaurante.findById(pedido.restaurante_id).lean();
        return { ...pedido, restaurante };
      })
    );

    res.json(pedidosConRestaurante);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// R5: GET /api/a/repartidores/:id/pedidos - Pedidos asignados a un repartidor
router.get('/repartidores/:id/pedidos', async (req, res) => {
  try {
    const repartidor = await Repartidor.findById(req.params.id).lean();
    if (!repartidor) return res.status(404).json({ error: 'No encontrado' });

    const vehiculo = await Vehiculo.findOne({ id_repartidor: req.params.id }).lean();
    const pedidos = await Pedido.find({ repartidor_id: req.params.id }).lean();

    const pedidosConDireccion = await Promise.all(
      pedidos.map(async (pedido) => {
        const direccion = await Direccion.findById(pedido.id_direccion_entrega).lean();
        return { ...pedido, direccion };
      })
    );

    res.json({ ...repartidor, vehiculo, pedidos: pedidosConDireccion });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
