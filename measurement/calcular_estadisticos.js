/**
 * Calcula los estadisticos pedidos en la guia (media, mediana, desviacion estandar,
 * minimo, maximo, P95, coeficiente de variacion) a partir de results/mediciones.csv
 * y genera results/estadisticos.csv con una fila por combinacion modelo+volumen+endpoint.
 *
 * Uso: node measurement/calcular_estadisticos.js
 */
const fs = require('fs');
const path = require('path');

const CSV_PATH = path.join(__dirname, '../results/mediciones.csv');
const OUTPUT_PATH = path.join(__dirname, '../results/estadisticos.csv');

function leerCSV() {
  const contenido = fs.readFileSync(CSV_PATH, 'utf-8').trim().split('\n');
  const filas = contenido.slice(1); // saltar encabezado
  return filas.map((linea) => {
    const [modelo, volumen, endpoint, iteracion, latencia_ms] = linea.split(',');
    return { modelo, volumen: parseInt(volumen, 10), endpoint, iteracion: parseInt(iteracion, 10), latencia_ms: parseFloat(latencia_ms) };
  });
}

function media(arr) { return arr.reduce((a, b) => a + b, 0) / arr.length; }

function mediana(arr) {
  const ordenado = [...arr].sort((a, b) => a - b);
  const mid = Math.floor(ordenado.length / 2);
  return ordenado.length % 2 !== 0 ? ordenado[mid] : (ordenado[mid - 1] + ordenado[mid]) / 2;
}

function desviacionEstandar(arr, prom) {
  const varianza = arr.reduce((a, b) => a + Math.pow(b - prom, 2), 0) / arr.length;
  return Math.sqrt(varianza);
}

function percentil95(arr) {
  const ordenado = [...arr].sort((a, b) => a - b);
  const indice = Math.ceil(0.95 * ordenado.length) - 1;
  return ordenado[Math.min(indice, ordenado.length - 1)];
}

function interpretar(cv) {
  if (cv < 0.1) return 'Muy estable';
  if (cv < 0.3) return 'Estable';
  if (cv < 0.5) return 'Variable';
  return 'Muy variable';
}

function main() {
  if (!fs.existsSync(CSV_PATH)) {
    console.error(`No existe ${CSV_PATH}. Corre primero measurement/run_experiment.js para los 3 volumenes.`);
    process.exit(1);
  }

  const datos = leerCSV();
  const grupos = {};

  for (const fila of datos) {
    const clave = `${fila.modelo}|${fila.volumen}|${fila.endpoint}`;
    if (!grupos[clave]) grupos[clave] = [];
    grupos[clave].push(fila.latencia_ms);
  }

  const filasSalida = ['modelo,volumen,endpoint,media,mediana,desviacion_estandar,minimo,maximo,p95,coef_variacion,interpretacion'];

  const clavesOrdenadas = Object.keys(grupos).sort((a, b) => {
    const [ma, va, ea] = a.split('|');
    const [mb, vb, eb] = b.split('|');
    if (ma !== mb) return ma.localeCompare(mb);
    if (parseInt(va) !== parseInt(vb)) return parseInt(va) - parseInt(vb);
    return ea.localeCompare(eb);
  });

  for (const clave of clavesOrdenadas) {
    const [modelo, volumen, endpoint] = clave.split('|');
    const valores = grupos[clave];
    const prom = media(valores);
    const med = mediana(valores);
    const desv = desviacionEstandar(valores, prom);
    const min = Math.min(...valores);
    const max = Math.max(...valores);
    const p95 = percentil95(valores);
    const cv = desv / prom;

    filasSalida.push([
      modelo, volumen, endpoint,
      prom.toFixed(3), med.toFixed(3), desv.toFixed(3),
      min.toFixed(3), max.toFixed(3), p95.toFixed(3), cv.toFixed(3),
      interpretar(cv)
    ].join(','));
  }

  fs.writeFileSync(OUTPUT_PATH, filasSalida.join('\n'));
  console.log(`Estadisticos generados en ${OUTPUT_PATH}`);
  console.log(`Total de combinaciones modelo/volumen/endpoint: ${clavesOrdenadas.length}`);
}

main();
