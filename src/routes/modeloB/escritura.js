const express = require('express');
const router = express.Router();

const Cliente = require('../../models/modeloB/Cliente');
const Restaurante = require('../../models/modeloB/Restaurante');
const Menu = require('../../models/modeloB/Menu');
const Pedido = require('../../models/modeloB/Pedido');
const Repartidor = require('../../models/modeloB/Repartidor');

// W1: POST /api/b/clientes - Registrar cliente con direccion embebida en una sola escritura
router.post('/clientes', async (req, res) => {
  try {
    const cliente = await Cliente.create({
      nombre: req.body.nombre,
      email: req.body.email,
      telefono: req.body.telefono,
      direcciones: [{
        alias: req.body.alias || 'Casa',
        calle: req.body.calle,
        colonia: req.body.colonia,
        predeterminada: true
      }],
      preferencias: {
        categorias_favoritas: req.body.categorias_favoritas || [],
        metodo_pago_preferido: req.body.metodo_pago_preferido
      }
    });

    res.status(201).json(cliente);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// W2: POST /api/b/restaurantes - Crear restaurante con horario embebido + items de menu
router.post('/restaurantes', async (req, res) => {
  try {
    const restaurante = await Restaurante.create({
      nombre: req.body.nombre,
      categoria: req.body.categoria,
      zona: req.body.zona,
      telefono: req.body.telefono,
      horario: {
        lunes_viernes: req.body.lunes_viernes,
        sabado_domingo: req.body.sabado_domingo
      },
      calificacion_promedio: req.body.calificacion_promedio || 0
    });

    const menuCreado = [];
    for (const item of (req.body.menu || [])) {
      const menuItem = await Menu.create({
        restaurante_id: restaurante._id,
        nombre: item.nombre,
        descripcion: item.descripcion,
        precio: item.precio,
        categoria_menu: item.categoria_menu,
        ingredientes: item.ingredientes || [] // embebido directo, sin colecciones aparte
      });
      menuCreado.push(menuItem);
    }

    res.status(201).json({ restaurante, menu: menuCreado });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// W3: POST /api/b/pedidos - Procesar compra con items y primer tracking embebidos
router.post('/pedidos', async (req, res) => {
  try {
    // Se construye el snapshot de cada item a partir del Menu, una sola vez al crear el pedido.
    const itemsConSnapshot = [];
    for (const item of (req.body.items || [])) {
      const producto = await Menu.findById(item.producto_id).lean();
      itemsConSnapshot.push({
        producto_id: item.producto_id,
        nombre_producto: producto ? producto.nombre : item.nombre_producto,
        cantidad: item.cantidad,
        precio_unitario: producto ? producto.precio : item.precio_unitario,
        subtotal: (producto ? producto.precio : item.precio_unitario) * item.cantidad
      });
    }

    const pedido = await Pedido.create({
      numero_pedido: req.body.numero_pedido,
      cliente_id: req.body.cliente_id,
      restaurante_id: req.body.restaurante_id,
      repartidor_id: req.body.repartidor_id,
      direccion_entrega: req.body.direccion_entrega,
      items_pedido: itemsConSnapshot,
      total: req.body.total,
      estado_actual: 'Recibido',
      tracking: [{ estado: 'Recibido', timestamp: new Date() }],
      metodo_pago: req.body.metodo_pago,
      fecha_pedido: new Date()
    });

    res.status(201).json(pedido);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// W4: PATCH /api/b/pedidos/:id/estado - Actualizar estado y empujar nuevo tracking embebido
router.patch('/pedidos/:id/estado', async (req, res) => {
  try {
    const pedido = await Pedido.findByIdAndUpdate(
      req.params.id,
      {
        estado_actual: req.body.estado,
        $push: { tracking: { estado: req.body.estado, timestamp: new Date() } }
      },
      { new: true }
    );
    if (!pedido) return res.status(404).json({ error: 'No encontrado' });

    res.json(pedido);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// W5: PATCH /api/b/pedidos/:id/repartidor - Asignar repartidor a un pedido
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

    res.json(pedido);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
