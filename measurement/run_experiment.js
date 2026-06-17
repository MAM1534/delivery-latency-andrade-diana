/**
 * Script de medicion de latencia.
 * Requiere que el servidor (src/app.js) este corriendo en otra terminal,
 * y que ya se haya corrido el seed correspondiente al volumen que se va a medir.
 *
 * Uso: node measurement/run_experiment.js 1000
 *      node measurement/run_experiment.js 10000
 *      node measurement/run_experiment.js 100000
 *
 * Genera/agrega filas en results/mediciones.csv con las 700 mediciones de esa corrida
 * (10 endpoints x 35 iteraciones x 2 modelos) para ese volumen.
 * Corriendo los 3 volumenes se completan las 2,100 mediciones totales.
 */
const axios = require('axios');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const BASE_URL = `http://localhost:${process.env.PORT || 3000}`;
const ITERACIONES = 35;
const CSV_PATH = path.join(__dirname, '../results/mediciones.csv');

async function obtenerIdsDeReferencia(prefijo) {
  const restaurantes = await axios.get(`${BASE_URL}/api/${prefijo}/restaurantes`);
  const restauranteId = restaurantes.data[0]?._id;

  let pedidoId, clienteId, repartidorId, productoId;
  if (prefijo === 'a') {
    const Cliente = require('../src/models/modeloA/Cliente');
    const Pedido = require('../src/models/modeloA/Pedido');
    const Repartidor = require('../src/models/modeloA/Repartidor');
    const Menu = require('../src/models/modeloA/Menu');
    const cli = await Cliente.findOne().lean();
    const ped = await Pedido.findOne().lean();
    const rep = await Repartidor.findOne().lean();
    const prod = await Menu.findOne().lean();
    clienteId = cli?._id; pedidoId = ped?._id; repartidorId = rep?._id; productoId = prod?._id;
  } else {
    const Cliente = require('../src/models/modeloB/Cliente');
    const Pedido = require('../src/models/modeloB/Pedido');
    const Repartidor = require('../src/models/modeloB/Repartidor');
    const Menu = require('../src/models/modeloB/Menu');
    const cli = await Cliente.findOne().lean();
    const ped = await Pedido.findOne().lean();
    const rep = await Repartidor.findOne().lean();
    const prod = await Menu.findOne().lean();
    clienteId = cli?._id; pedidoId = ped?._id; repartidorId = rep?._id; productoId = prod?._id;
  }

  return { restauranteId, pedidoId, clienteId, repartidorId, productoId };
}

function construirPeticiones(prefijo, ids, volumen) {
  const sufijo = `${prefijo.toUpperCase()}-${volumen}-${Date.now()}`;
  return {
    R1: () => axios.get(`${BASE_URL}/api/${prefijo}/restaurantes`),
    R2: () => axios.get(`${BASE_URL}/api/${prefijo}/restaurantes/${ids.restauranteId}/detalle`),
    R3: () => axios.get(`${BASE_URL}/api/${prefijo}/pedidos/${ids.pedidoId}/detalle`),
    R4: () => axios.get(`${BASE_URL}/api/${prefijo}/clientes/${ids.clienteId}/pedidos`),
    R5: () => axios.get(`${BASE_URL}/api/${prefijo}/repartidores/${ids.repartidorId}/pedidos`),
    W1: (i) => axios.post(`${BASE_URL}/api/${prefijo}/clientes`, {
      nombre: `Cliente Test ${sufijo}-${i}`, email: `test-${sufijo}-${i}@mail.com`,
      telefono: '555-0000', calle: 'Calle Falsa 123', colonia: 'Centro', metodo_pago_preferido: 'efectivo'
    }),
    W2: (i) => axios.post(`${BASE_URL}/api/${prefijo}/restaurantes`, {
      nombre: `Restaurante Test ${sufijo}-${i}`, categoria: 'Pizza', zona: 'Central', telefono: '555-1111',
      lunes_viernes: '11:00-23:00', sabado_domingo: '12:00-00:00',
      menu: [{ nombre: 'Platillo Test', descripcion: 'desc', precio: 10, categoria_menu: 'Plato fuerte', ingredientes: ['a', 'b'] }]
    }),
    W3: (i) => axios.post(`${BASE_URL}/api/${prefijo}/pedidos`, {
      numero_pedido: `TEST-${sufijo}-${i}`, cliente_id: ids.clienteId, restaurante_id: ids.restauranteId,
      repartidor_id: ids.repartidorId, id_direccion_entrega: ids.clienteId, direccion_entrega: { calle: 'Calle Falsa', colonia: 'Centro', zona: 'Central' },
      total: 100, metodo_pago: 'efectivo', items: [{ producto_id: ids.productoId, cantidad: 1, nombre_producto: 'Producto Test', precio_unitario: 100 }]
    }),
    W4: () => axios.patch(`${BASE_URL}/api/${prefijo}/pedidos/${ids.pedidoId}/estado`, { estado: 'Preparando' }),
    W5: () => axios.patch(`${BASE_URL}/api/${prefijo}/pedidos/${ids.pedidoId}/repartidor`, { repartidor_id: ids.repartidorId })
  };
}

async function medirEndpoint(nombre, fn, iteracion) {
  const inicio = performance.now();
  try {
    await fn(iteracion);
  } catch (err) {
    console.warn(`  Aviso en ${nombre} iter ${iteracion}: ${err.message}`);
  }
  return performance.now() - inicio;
}

function asegurarCSV() {
  if (!fs.existsSync(CSV_PATH)) {
    fs.mkdirSync(path.dirname(CSV_PATH), { recursive: true });
    fs.writeFileSync(CSV_PATH, 'modelo,volumen,endpoint,iteracion,latencia_ms\n');
  }
}

function escribirFila(modelo, volumen, endpoint, iteracion, latencia) {
  fs.appendFileSync(CSV_PATH, `${modelo},${volumen},${endpoint},${iteracion},${latencia.toFixed(3)}\n`);
}

async function correrModelo(prefijo, modeloLabel, volumen) {
  console.log(`\n--- Midiendo Modelo ${modeloLabel} | Volumen ${volumen} ---`);
  const ids = await obtenerIdsDeReferencia(prefijo);
  const peticiones = construirPeticiones(prefijo, ids, volumen);

  for (const [endpoint, fn] of Object.entries(peticiones)) {
    console.log(`Endpoint ${endpoint}: corriendo ${ITERACIONES} iteraciones...`);
    for (let i = 1; i <= ITERACIONES; i++) {
      const latencia = await medirEndpoint(endpoint, fn, i);
      escribirFila(modeloLabel, volumen, endpoint, i, latencia);
    }
  }
}

async function main() {
  const volumen = parseInt(process.argv[2], 10);
  if (!volumen || ![1000, 10000, 100000].includes(volumen)) {
    console.error('Uso: node measurement/run_experiment.js [1000|10000|100000]');
    process.exit(1);
  }

  asegurarCSV();

  await correrModelo('a', 'A', volumen);
  await correrModelo('b', 'B', volumen);

  console.log(`\nMedicion completa para volumen ${volumen}. Resultados acumulados en ${CSV_PATH}`);
  process.exit(0);
}

main().catch((err) => {
  console.error('Error en la medicion:', err);
  process.exit(1);
});