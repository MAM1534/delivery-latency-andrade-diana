"""
Genera graficas comparativas de Media y P95 entre Modelo A y Modelo B,
a partir de results/estadisticos.csv

Uso: python3 graficar_resultados.py
Requiere: pandas, matplotlib (pip install pandas matplotlib --break-system-packages)
"""
import pandas as pd
import matplotlib.pyplot as plt
import os

RESULTS_DIR = os.path.join(os.path.dirname(__file__), '..', 'results')
CSV_PATH = os.path.join(RESULTS_DIR, 'estadisticos.csv')

df = pd.read_csv(CSV_PATH)

volumenes = sorted(df['volumen'].unique())
endpoints = sorted(df['endpoint'].unique())

# Grafica 1: Media de latencia por endpoint, comparando A vs B, una subgrafica por volumen
fig, axes = plt.subplots(1, len(volumenes), figsize=(18, 5), sharey=False)
for idx, vol in enumerate(volumenes):
    ax = axes[idx] if len(volumenes) > 1 else axes
    subset = df[df['volumen'] == vol]
    pivot = subset.pivot(index='endpoint', columns='modelo', values='media').reindex(endpoints)
    pivot.plot(kind='bar', ax=ax, color={'A': '#e74c3c', 'B': '#2ecc71'})
    ax.set_title(f'Media de latencia - {vol:,} documentos')
    ax.set_xlabel('Endpoint')
    ax.set_ylabel('Latencia (ms)')
    ax.legend(title='Modelo')
plt.tight_layout()
plt.savefig(os.path.join(RESULTS_DIR, 'comparativa_media.png'), dpi=150)
plt.close()

# Grafica 2: P95 de latencia por endpoint, comparando A vs B, una subgrafica por volumen
fig, axes = plt.subplots(1, len(volumenes), figsize=(18, 5), sharey=False)
for idx, vol in enumerate(volumenes):
    ax = axes[idx] if len(volumenes) > 1 else axes
    subset = df[df['volumen'] == vol]
    pivot = subset.pivot(index='endpoint', columns='modelo', values='p95').reindex(endpoints)
    pivot.plot(kind='bar', ax=ax, color={'A': '#e74c3c', 'B': '#2ecc71'})
    ax.set_title(f'P95 de latencia - {vol:,} documentos')
    ax.set_xlabel('Endpoint')
    ax.set_ylabel('Latencia (ms)')
    ax.legend(title='Modelo')
plt.tight_layout()
plt.savefig(os.path.join(RESULTS_DIR, 'comparativa_p95.png'), dpi=150)
plt.close()

# Grafica 3: Tendencia de la media segun el volumen, para cada modelo (promediando todos los endpoints)
fig, ax = plt.subplots(figsize=(8, 5))
tendencia = df.groupby(['modelo', 'volumen'])['media'].mean().reset_index()
for modelo, color in [('A', '#e74c3c'), ('B', '#2ecc71')]:
    sub = tendencia[tendencia['modelo'] == modelo].sort_values('volumen')
    ax.plot(sub['volumen'], sub['media'], marker='o', label=f'Modelo {modelo}', color=color)
ax.set_xscale('log')
ax.set_xlabel('Volumen de documentos (escala log)')
ax.set_ylabel('Latencia media (ms)')
ax.set_title('Tendencia de latencia media segun volumen de datos')
ax.legend()
ax.grid(True, alpha=0.3)
plt.tight_layout()
plt.savefig(os.path.join(RESULTS_DIR, 'tendencia_volumen.png'), dpi=150)
plt.close()

print("Graficas generadas en la carpeta results/:")
print(" - comparativa_media.png")
print(" - comparativa_p95.png")
print(" - tendencia_volumen.png")
