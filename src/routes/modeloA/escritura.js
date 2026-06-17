const express = require('express');
const router = express.Router();

const Cliente = require('../../models/modeloA/Cliente');
const Direccion = require('../../models/modeloA/Direccion');
const Restaurante = require('../../models/modeloA/Restaurante');
const Horario = require('../../models/modeloA/Horario');
const Menu = require('../../models/modeloA/Menu');
const Ingrediente = require('../../models/modeloA/Ingrediente');
const Pedido = require('../../models/modeloA/Pedido');
const ItemPedido = require('../../models/modeloA/ItemPedido');
const Tracking = require('../../models/modeloA/Tracking');
const Repartidor = require('../../models/modeloA/Repartidor');

// W1: POST /api/a/clientes - Registrar cliente + su direccion en coleccion separada
router.post('/clientes', async (req, res) => {
  try {
    const cliente = await Cliente.create({
      nombre: req.body.nombre,
      email: req.body.email,
      telefono: req.body.telefono,
      metodo_pago_preferido: req.body.metodo_pago_preferido
    });

    const direccion = await Direccion.create({
      id_cliente: cliente._id,
      alias: req.body.alias || 'Casa',
      calle: req.body.calle,
      colonia: req.body.colonia,
      predeterminada: true
    });

    res.status(201).json({ cliente, direccion });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// W2: POST /api/a/restaurantes - Crear restaurante + horario + items de menu + ingredientes
router.post('/restaurantes', async (req, res) => {
  try {
    const restaurante = await Restaurante.create({
      nombre: req.body.nombre,
      categoria: req.body.categoria,
      zona: req.body.zona,
      telefono: req.body.telefono,
      calificacion_promedio: req.body.calificacion_promedio || 0
    });

    const horario = await Horario.create({
      id_restaurante: restaurante._id,
      lunes_viernes: req.body.lunes_viernes,
      sabado_domingo: req.body.sabado_domingo
    });

    const menuCreado = [];
    for (const item of (req.body.menu || [])) {
      const menuItem = await Menu.create({
        restaurante_id: restaurante._id,
        nombre: item.nombre,
        descripcion: item.descripcion,
        precio: item.precio,
        categoria_menu: item.categoria_menu
      });
      for (const ing of (item.ingredientes || [])) {
        await Ingrediente.create({ id_menu: menuItem._id, nombre_ingrediente: ing });
      }
      menuCreado.push(menuItem);
    }

    res.status(201).json({ restaurante, horario, menu: menuCreado });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// W3: POST /api/a/pedidos - Procesar compra (pedido + items en coleccion separada)
router.post('/pedidos', async (req, res) => {
  try {
    const pedido = await Pedido.create({
      numero_pedido: req.body.numero_pedido,
      cliente_id: req.body.cliente_id,
      restaurante_id: req.body.restaurante_id,
      repartidor_id: req.body.repartidor_id,
      id_direccion_entrega: req.body.id_direccion_entrega,
      total: req.body.total,
      estado_actual: 'Recibido',
      metodo_pago: req.body.metodo_pago,
      fecha_pedido: new Date()
    });

    const itemsCreados = [];
    for (const item of (req.body.items || [])) {
      const itemPedido = await ItemPedido.create({
        id_pedido: pedido._id,
        producto_id: item.producto_id,
        cantidad: item.cantidad
      });
      itemsCreados.push(itemPedido);
    }

    await Tracking.create({ id_pedido: pedido._id, estado: 'Recibido', timestamp: new Date() });

    res.status(201).json({ pedido, items: itemsCreados });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// W4: PATCH /api/a/pedidos/:id/estado - Actualizar estado y registrar tracking
router.patch('/pedidos/:id/estado', async (req, res) => {
  try {
    const pedido = await Pedido.findByIdAndUpdate(
      req.params.id,
      { estado_actual: req.body.estado },
      { new: true }
    );
    if (!pedido) return res.status(404).json({ error: 'No encontrado' });

    const tracking = await Tracking.create({
      id_pedido: pedido._id,
      estado: req.body.estado,
      timestamp: new Date()
    });

    res.json({ pedido, tracking });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// W5: PATCH /api/a/pedidos/:id/repartidor - Asignar repartidor a un pedido
router.patch('/pedidos/:id/repartidor', async (req, res) => {
  try {
    const repartidor = await Repartidor.findById(req.body.repartidor_id).lean();
    if (!repartidor) return res.status(404).json({ error: 'Repartidor no encontrado' });

    const pedido = await Pedido.findByIdAndUpdate(
      req.params.id,
      { repartidor_id: req.body.repartidor_id },
      { new: true }
    );
    if (!pedido) return res.status(404).json({ error: 'Pedido no encontrado' });

    res.json({ pedido, repartidor });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
