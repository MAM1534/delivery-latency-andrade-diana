const express = require('express');
const router = express.Router();

const Restaurante = require('../../models/modeloB/Restaurante');
const Menu = require('../../models/modeloB/Menu');
const Pedido = require('../../models/modeloB/Pedido');
const Cliente = require('../../models/modeloB/Cliente');
const Repartidor = require('../../models/modeloB/Repartidor');

// R1: GET /api/b/restaurantes - Listar restaurantes basicos
router.get('/restaurantes', async (req, res) => {
  try {
    const restaurantes = await Restaurante.find().limit(50).lean();
    res.json(restaurantes);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// R2: GET /api/b/restaurantes/:id/detalle - Restaurante + su menu en una sola consulta extra
router.get('/restaurantes/:id/detalle', async (req, res) => {
  try {
    const restaurante = await Restaurante.findById(req.params.id).lean();
    if (!restaurante) return res.status(404).json({ error: 'No encontrado' });

    // El horario ya vive embebido dentro del restaurante; solo se necesita
    // una consulta adicional para traer el menu (ingredientes ya van embebidos en cada item).
    const menu = await Menu.find({ restaurante_id: req.params.id }).lean();

    res.json({ ...restaurante, menu });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// R3: GET /api/b/pedidos/:id/detalle - Pedido completo, items y tracking ya embebidos
router.get('/pedidos/:id/detalle', async (req, res) => {
  try {
    const pedido = await Pedido.findById(req.params.id).lean();
    if (!pedido) return res.status(404).json({ error: 'No encontrado' });

    // items_pedido (con snapshot de nombre/precio) y tracking ya estan embebidos:
    // solo se necesitan 3 lookups livianos para datos que cambian con frecuencia (cliente, repartidor).
    const cliente = await Cliente.findById(pedido.cliente_id).lean();
    const repartidor = await Repartidor.findById(pedido.repartidor_id).lean();

    res.json({ ...pedido, cliente, repartidor });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// R4: GET /api/b/clientes/:id/pedidos - Historial de pedidos de un cliente
router.get('/clientes/:id/pedidos', async (req, res) => {
  try {
    const pedidos = await Pedido.find({ cliente_id: req.params.id }).sort({ fecha_pedido: -1 }).lean();
    res.json(pedidos);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// R5: GET /api/b/repartidores/:id/pedidos - Pedidos asignados a un repartidor
router.get('/repartidores/:id/pedidos', async (req, res) => {
  try {
    const repartidor = await Repartidor.findById(req.params.id).lean();
    if (!repartidor) return res.status(404).json({ error: 'No encontrado' });

    // direccion_entrega ya viene embebida en cada pedido, no requiere lookup adicional.
    const pedidos = await Pedido.find({ repartidor_id: req.params.id }).lean();

    res.json({ ...repartidor, pedidos });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
