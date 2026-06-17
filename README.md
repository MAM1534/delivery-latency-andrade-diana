# Proyecto: Comparacion de latencia MongoDB - Delivery de Comida

Modelo A (referenciado, 12 colecciones) vs Modelo B (optimizado con embedding, 5 colecciones).

## 1. Instalar dependencias

Abre una terminal dentro de la carpeta del proyecto y corre:

```
npm install
```

## 2. Configurar la conexion a MongoDB Atlas

1. Renombra el archivo `.env.example` a `.env`
2. En MongoDB Atlas, crea (o usa) un cluster. Boton **Connect** -> **Drivers** -> Node.js, copia el connection string.
3. Pega ese string DOS veces en el `.env`, cambiando solo el nombre de la base al final de la URL:
   - `MONGO_URI_A` debe apuntar a la base `delivery_modelo_a`
   - `MONGO_URI_B` debe apuntar a la base `delivery_modelo_b`

Ejemplo de como debe quedar (con tu usuario/password reales):
```
MONGO_URI_A=mongodb+srv://tuUsuario:tuPassword@cluster0.xxxxx.mongodb.net/delivery_modelo_a?retryWrites=true&w=majority
MONGO_URI_B=mongodb+srv://tuUsuario:tuPassword@cluster0.xxxxx.mongodb.net/delivery_modelo_b?retryWrites=true&w=majority
```

No necesitas crear las bases manualmente, Mongo las crea solas en cuanto se inserta el primer documento.

## 3. Cargar datos (seed)

Tienes que correr los 3 volumenes, uno a la vez (cada uno BORRA los datos del anterior, asi que mide inmediatamente despues de cada seed):

```
node seeds/seed.js 1000
```

Espera a que termine (te va mostrando el avance), luego sigue con el experimento de medicion para ese volumen (paso 5) ANTES de correr el siguiente seed.

## 4. Levantar el servidor

En OTRA terminal (deja esta corriendo todo el tiempo mientras mides):

```
npm start
```

Debe decir "Servidor corriendo en http://localhost:3000" y los mensajes de conexion a ambos modelos.

## 5. Correr la medicion (genera el CSV)

Con el servidor corriendo, en una tercera terminal:

```
node measurement/run_experiment.js 1000
```

Esto hace las 35 iteraciones x 10 endpoints x 2 modelos = 700 mediciones para ese volumen,
y las va guardando en `results/mediciones.csv`.

## 6. Repetir para los otros volumenes

Para 10,000:
```
node seeds/seed.js 10000
node measurement/run_experiment.js 10000
```

Para 100,000 (tardara mas en cargar):
```
node seeds/seed.js 100000
node measurement/run_experiment.js 100000
```

Al final, `results/mediciones.csv` debe tener 2,100 filas de datos (mas el encabezado).

## 7. Calcular estadisticos

```
node measurement/calcular_estadisticos.js
```

Genera `results/estadisticos.csv` con media, mediana, desviacion estandar, minimo, maximo, P95 y coeficiente de variacion por cada combinacion modelo+volumen+endpoint.

## 8. Generar las graficas

Requiere Python con pandas y matplotlib:

```
pip install pandas matplotlib --break-system-packages
python3 measurement/graficar_resultados.py
```

Genera 3 imagenes en `results/`:
- `comparativa_media.png`
- `comparativa_p95.png`
- `tendencia_volumen.png`

## Notas importantes

- Si `node measurement/run_experiment.js` falla con un error de conexion, revisa que el servidor (`npm start`) este corriendo en otra terminal.
- Las peticiones W3 (crear pedido) usan IDs de ejemplo fijos solo para medir latencia de escritura; algunos pueden fallar por duplicado de `numero_pedido` si corres el experimento dos veces para el mismo volumen sin volver a hacer seed -- esto no afecta las mediciones de latencia ya registradas.
- Si Atlas esta en un tier gratuito (M0), 100,000 documentos por modelo (mas sus colecciones relacionadas) deberia caber sin problema, pero la carga puede tardar varios minutos.
