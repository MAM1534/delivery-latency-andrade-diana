/**
 * Script de carga de datos (seed).
 * Genera la MISMA cantidad de informacion en el Modelo A y el Modelo B,
 * respetando el mismo patron de datos para que la comparacion sea justa.
 *
 * Uso: node seeds/seed.js 1000
 *      node seeds/seed.js 10000
 *      node seeds/seed.js 100000
 */
const { faker } = require('@faker-js/faker');
require('dotenv').config();
const { connectionA, connectionB } = require('../src/config/db');

// Modelo A
const ClienteA = require('../src/models/modeloA/Cliente');
const DireccionA = require('../src/models/modeloA/Direccion');
const RestauranteA = require('../src/models/modeloA/Restaurante');
const HorarioA = require('../src/models/modeloA/Horario');
const MenuA = require('../src/models/modeloA/Menu');
const IngredienteA = require('../src/models/modeloA/Ingrediente');
const RepartidorA = require('../src/models/modeloA/Repartidor');
const VehiculoA = require('../src/models/modeloA/Vehiculo');
const ZonaCoberturaA = require('../src/models/modeloA/ZonaCobertura');
const PedidoA = require('../src/models/modeloA/Pedido');
const ItemPedidoA = require('../src/models/modeloA/ItemPedido');
const TrackingA = require('../src/models/modeloA/Tracking');

// Modelo B
const ClienteB = require('../src/models/modeloB/Cliente');
const RestauranteB = require('../src/models/modeloB/Restaurante');
const MenuB = require('../src/models/modeloB/Menu');
const RepartidorB = require('../src/models/modeloB/Repartidor');
const PedidoB = require('../src/models/modeloB/Pedido');

const CATEGORIAS = ['Pizza', 'Sushi', 'Hamburguesas', 'Tacos', 'Comida China', 'Saludable', 'Postres'];
const ZONAS = ['Central', 'North', 'South', 'East', 'West'];
const ESTADOS_PEDIDO = ['Recibido', 'Preparando', 'En camino', 'Entregado'];
const METODOS_PAGO = ['tarjeta_credito', 'tarjeta_debito', 'efectivo', 'paypal'];

function batchSize(total) {
  // Insertamos en lotes para no saturar memoria con 100,000 documentos.
  return total >= 50000 ? 2000 : 500;
}

async function limpiarColecciones() {
  console.log('Limpiando colecciones existentes...');
  await Promise.all([
    ClienteA.deleteMany({}), DireccionA.deleteMany({}), RestauranteA.deleteMany({}),
    HorarioA.deleteMany({}), MenuA.deleteMany({}), IngredienteA.deleteMany({}),
    RepartidorA.deleteMany({}), VehiculoA.deleteMany({}), ZonaCoberturaA.deleteMany({}),
    PedidoA.deleteMany({}), ItemPedidoA.deleteMany({}), TrackingA.deleteMany({}),
    ClienteB.deleteMany({}), RestauranteB.deleteMany({}), MenuB.deleteMany({}),
    RepartidorB.deleteMany({}), PedidoB.deleteMany({})
  ]);
}

async function seedClientesYRestaurantesYRepartidores(totalClientes, totalRestaurantes, totalRepartidores) {
  console.log(`Generando ${totalClientes} clientes...`);
  const clientesA = [], clientesB = [], direccionesA = [];

  for (let i = 0; i < totalClientes; i++) {
    const nombre = faker.person.fullName();
    const email = faker.internet.email({ firstName: nombre.split(' ')[0] }) + i; // evitar duplicados
    const telefono = faker.phone.number();
    const calle = faker.location.streetAddress();
    const colonia = faker.location.county();
    const metodoPago = faker.helpers.arrayElement(METODOS_PAGO);
    const categoriasFav = faker.helpers.arrayElements(CATEGORIAS, 2);

    clientesA.push({ nombre, email, telefono, metodo_pago_preferido: metodoPago });
    clientesB.push({
      nombre, email, telefono,
      direcciones: [{ alias: 'Casa', calle, colonia, predeterminada: true }],
      preferencias: { categorias_favoritas: categoriasFav, metodo_pago_preferido: metodoPago }
    });
  }

  const insertadosA = await ClienteA.insertMany(clientesA, { ordered: false });
  const insertadosB = await ClienteB.insertMany(clientesB, { ordered: false });

  for (let i = 0; i < insertadosA.length; i++) {
    direccionesA.push({
      id_cliente: insertadosA[i]._id,
      alias: 'Casa',
      calle: clientesB[i].direcciones[0].calle,
      colonia: clientesB[i].direcciones[0].colonia,
      predeterminada: true
    });
  }
  const direccionesInsertadasA = await DireccionA.insertMany(direccionesA, { ordered: false });

  console.log(`Generando ${totalRestaurantes} restaurantes con su menu...`);
  const restaurantesAIds = [], restaurantesBIds = [], menuAIds = [], menuBIds = [];

  for (let i = 0; i < totalRestaurantes; i++) {
    const nombre = faker.company.name();
    const categoria = faker.helpers.arrayElement(CATEGORIAS);
    const zona = faker.helpers.arrayElement(ZONAS);
    const telefono = faker.phone.number();
    const calificacion = faker.number.float({ min: 3, max: 5, fractionDigits: 1 });
    const lv = '11:00-23:00', sd = '12:00-00:00';

    const restA = await RestauranteA.create({ nombre, categoria, zona, telefono, calificacion_promedio: calificacion });
    await HorarioA.create({ id_restaurante: restA._id, lunes_viernes: lv, sabado_domingo: sd });
    restaurantesAIds.push(restA._id);

    const restB = await RestauranteB.create({
      nombre, categoria, zona, telefono,
      horario: { lunes_viernes: lv, sabado_domingo: sd },
      calificacion_promedio: calificacion
    });
    restaurantesBIds.push(restB._id);

    // 5 platillos por restaurante
    for (let j = 0; j < 5; j++) {
      const nombrePlatillo = faker.commerce.productName();
      const descripcion = faker.commerce.productDescription();
      const precio = parseFloat(faker.commerce.price({ min: 5, max: 30 }));
      const categoriaMenu = faker.helpers.arrayElement(['Entrada', 'Plato fuerte', 'Postre', 'Bebida']);
      const ingredientes = faker.helpers.arrayElements(
        ['pollo', 'res', 'tomate', 'queso', 'cilantro', 'crema', 'lechuga', 'arroz', 'frijol'], 4
      );

      const menuItemA = await MenuA.create({ restaurante_id: restA._id, nombre: nombrePlatillo, descripcion, precio, categoria_menu: categoriaMenu });
      for (const ing of ingredientes) {
        await IngredienteA.create({ id_menu: menuItemA._id, nombre_ingrediente: ing });
      }
      menuAIds.push({ id: menuItemA._id, restauranteId: restA._id, precio, nombre: nombrePlatillo });

      const menuItemB = await MenuB.create({ restaurante_id: restB._id, nombre: nombrePlatillo, descripcion, precio, categoria_menu: categoriaMenu, ingredientes });
      menuBIds.push({ id: menuItemB._id, restauranteId: restB._id, precio, nombre: nombrePlatillo });
    }
  }

  console.log(`Generando ${totalRepartidores} repartidores...`);
  const repartidoresAIds = [], repartidoresBIds = [];
  for (let i = 0; i < totalRepartidores; i++) {
    const nombre = faker.person.fullName();
    const email = faker.internet.email() + i;
    const telefono = faker.phone.number();
    const calificacion = faker.number.float({ min: 3.5, max: 5, fractionDigits: 1 });
    const tipo = faker.helpers.arrayElement(['Motocicleta', 'Bicicleta', 'Automovil']);
    const marca = faker.vehicle.manufacturer();
    const modelo = faker.vehicle.model();
    const placa = faker.vehicle.vrm();
    const zonasCobertura = faker.helpers.arrayElements(ZONAS, 2);

    const repA = await RepartidorA.create({ nombre, email, telefono, calificacion });
    await VehiculoA.create({ id_repartidor: repA._id, tipo, marca, modelo, placa });
    for (const zona of zonasCobertura) {
      await ZonaCoberturaA.create({ id_repartidor: repA._id, zona });
    }
    repartidoresAIds.push(repA._id);

    const repB = await RepartidorB.create({
      nombre, email, telefono,
      vehiculo: { tipo, marca, modelo, placa },
      zona_cobertura: zonasCobertura,
      calificacion
    });
    repartidoresBIds.push(repB._id);
  }

  // Se indexa el menu por restaurante UNA sola vez aqui, en lugar de filtrar el arreglo
  // completo dentro del ciclo de cada pedido (eso seria muy lento con 100,000 pedidos).
  const menuPorRestauranteA = {};
  const menuPorRestauranteB = {};
  for (const item of menuAIds) {
    const key = item.restauranteId.toString();
    if (!menuPorRestauranteA[key]) menuPorRestauranteA[key] = [];
    menuPorRestauranteA[key].push(item);
  }
  for (const item of menuBIds) {
    const key = item.restauranteId.toString();
    if (!menuPorRestauranteB[key]) menuPorRestauranteB[key] = [];
    menuPorRestauranteB[key].push(item);
  }

  return { clientesAIds: insertadosA.map(c => c._id), clientesBIds: insertadosB.map(c => c._id),
    direccionesAIds: direccionesInsertadasA.map(d => d._id),
    restaurantesAIds, restaurantesBIds, repartidoresAIds, repartidoresBIds,
    menuPorRestauranteA, menuPorRestauranteB };
}

async function seedPedidos(total, refs) {
  console.log(`Generando ${total} pedidos...`);
  const tam = batchSize(total);
  let creados = 0;

  while (creados < total) {
    const loteSize = Math.min(tam, total - creados);
    const pedidosA = [], pedidosB = [];

    for (let i = 0; i < loteSize; i++) {
      const numeroPedido = `ORD-${creados + i + 1}`;
      const clienteIdx = faker.number.int({ min: 0, max: refs.clientesAIds.length - 1 });
      const restauranteIdx = faker.number.int({ min: 0, max: refs.restaurantesAIds.length - 1 });
      const repartidorIdx = faker.number.int({ min: 0, max: refs.repartidoresAIds.length - 1 });
      const estado = faker.helpers.arrayElement(ESTADOS_PEDIDO);
      const metodoPago = faker.helpers.arrayElement(METODOS_PAGO);
      const fechaPedido = faker.date.recent({ days: 90 });
      const zona = faker.helpers.arrayElement(ZONAS);
      const calle = faker.location.streetAddress();
      const colonia = faker.location.county();

      // Elegir 1-3 productos del menu del restaurante elegido (mismo set de productos para A y B por indice)
      const idRestauranteAKey = refs.restaurantesAIds[restauranteIdx].toString();
      const idRestauranteBKey = refs.restaurantesBIds[restauranteIdx].toString();
      const menuDelRestauranteA = refs.menuPorRestauranteA[idRestauranteAKey] || [];
      const menuDelRestauranteB = refs.menuPorRestauranteB[idRestauranteBKey] || [];
      const cantidadItems = faker.number.int({ min: 1, max: 3 });
      const itemsA = [], itemsB = [];
      let total_pedido = 0;

      for (let k = 0; k < cantidadItems && k < menuDelRestauranteA.length; k++) {
        const prodA = menuDelRestauranteA[k];
        const prodB = menuDelRestauranteB[k];
        const cantidad = faker.number.int({ min: 1, max: 3 });
        const subtotal = prodA.precio * cantidad;
        total_pedido += subtotal;

        itemsA.push({ producto_id: prodA.id, cantidad });
        itemsB.push({
          producto_id: prodB.id, nombre_producto: prodB.nombre,
          cantidad, precio_unitario: prodB.precio, subtotal
        });
      }

      pedidosA.push({
        numero_pedido: numeroPedido,
        cliente_id: refs.clientesAIds[clienteIdx],
        restaurante_id: refs.restaurantesAIds[restauranteIdx],
        repartidor_id: refs.repartidoresAIds[repartidorIdx],
        id_direccion_entrega: refs.direccionesAIds[clienteIdx],
        total: total_pedido, estado_actual: estado, metodo_pago: metodoPago, fecha_pedido: fechaPedido,
        _itemsA: itemsA
      });

      pedidosB.push({
        numero_pedido: numeroPedido,
        cliente_id: refs.clientesBIds[clienteIdx],
        restaurante_id: refs.restaurantesBIds[restauranteIdx],
        repartidor_id: refs.repartidoresBIds[repartidorIdx],
        direccion_entrega: { calle, colonia, zona },
        items_pedido: itemsB,
        total: total_pedido, estado_actual: estado,
        tracking: [{ estado: 'Recibido', timestamp: fechaPedido }, { estado, timestamp: fechaPedido }],
        metodo_pago: metodoPago, fecha_pedido: fechaPedido
      });
    }

    const insertadosA = await PedidoA.insertMany(pedidosA.map(p => ({ ...p, _itemsA: undefined })), { ordered: false });
    await PedidoB.insertMany(pedidosB, { ordered: false });

    // Crear items_pedido y tracking del Modelo A referenciando el _id real del pedido insertado
    const itemsParaInsertar = [];
    const trackingParaInsertar = [];
    for (let i = 0; i < insertadosA.length; i++) {
      for (const item of pedidosA[i]._itemsA) {
        itemsParaInsertar.push({ id_pedido: insertadosA[i]._id, producto_id: item.producto_id, cantidad: item.cantidad });
      }
      trackingParaInsertar.push({ id_pedido: insertadosA[i]._id, estado: 'Recibido', timestamp: insertadosA[i].fecha_pedido });
      trackingParaInsertar.push({ id_pedido: insertadosA[i]._id, estado: insertadosA[i].estado_actual, timestamp: insertadosA[i].fecha_pedido });
    }
    if (itemsParaInsertar.length) await ItemPedidoA.insertMany(itemsParaInsertar, { ordered: false });
    if (trackingParaInsertar.length) await TrackingA.insertMany(trackingParaInsertar, { ordered: false });

    creados += loteSize;
    console.log(`  ${creados}/${total} pedidos creados`);
  }
}

async function main() {
  const total = parseInt(process.argv[2], 10);
  if (!total || ![1000, 10000, 100000].includes(total)) {
    console.error('Uso: node seeds/seed.js [1000|10000|100000]');
    process.exit(1);
  }

  // Si la conexion ya esta lista (readyState 1) no esperamos el evento 'connected',
  // porque ese evento ya pudo haber ocurrido antes de llegar a esta linea.
  async function esperarConexion(conn, nombre) {
    if (conn.readyState === 1) return;
    await new Promise((resolve, reject) => {
      conn.once('connected', resolve);
      conn.once('error', reject);
    });
    console.log(`Conexion ${nombre} lista.`);
  }

  await esperarConexion(connectionA, 'Modelo A');
  await esperarConexion(connectionB, 'Modelo B');

  await limpiarColecciones();

  // Proporciones: por cada 1000 pedidos, ~50 clientes, ~10 restaurantes, ~15 repartidores.
  // Se escala proporcionalmente para 10,000 y 100,000.
  const totalClientes = Math.max(50, Math.round(total * 0.05));
  const totalRestaurantes = Math.max(10, Math.round(total * 0.01));
  const totalRepartidores = Math.max(15, Math.round(total * 0.015));

  const refs = await seedClientesYRestaurantesYRepartidores(totalClientes, totalRestaurantes, totalRepartidores);
  await seedPedidos(total, refs);

  console.log(`\nCarga completa para volumen de ${total} pedidos.`);
  console.log(`Clientes: ${totalClientes} | Restaurantes: ${totalRestaurantes} | Repartidores: ${totalRepartidores}`);
  process.exit(0);
}

main().catch((err) => {
  console.error('Error en seed:', err);
  process.exit(1);
});