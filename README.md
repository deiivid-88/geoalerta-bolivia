# GeoAlerta Bolivia — Monitoreo Territorial y Minero (Desafío 04 / ORO-4.2)

Plataforma web geoespacial para la visualización, análisis y priorización de zonas de actividad minera aurífera aluvial y alertas territoriales en Bolivia, desarrollada en el marco de **Gold4Good Hackathon 2026 (Desafío 04 — ORO-4.2)**.

## Arquitectura General

Para garantizar tiempos de carga rápidos, alta disponibilidad y despliegue gratuito/escalable en **Vercel** sin cuellos de botella de cómputo en vivo, el proyecto utiliza una arquitectura de **análisis satelital precalculado**:

$$\text{Google Earth Engine (GEE)} \rightarrow \text{GeoJSON Nacional Ligero} \rightarrow \text{public/brand/} \rightarrow \text{Visor Leaflet (React + Vercel)}$$

1. **Procesamiento multimodal a escala nacional (GEE):** Combina imágenes ópticas Sentinel-2 (2022 vs. 2026), radar Sentinel-1 (SAR), hidrología MERIT Hydro, agua superficial JRC y cobertura ESA WorldCover sobre una grilla nacional de $5\text{ km} \times 5\text{ km}$.
2. **Exportación estática ligera:** Las zonas prioritarias se exportan a `desafio4_bolivia_zonas.geojson` (y se recortan al límite nacional de Bolivia) para servirse como archivo estático desde `public/brand/`.
3. **Visualización interactiva en cliente:** El visor cartográfico (`src/components/GeoMap.tsx`) carga las capas de forma asíncrona con Leaflet y permite encender/apagar cada capa de manera independiente, consultar tooltips detallados y cruzar la evidencia satelital con registros, áreas protegidas, municipios y denuncias ciudadanas.

---
.
## Capas del Visor Cartográfico (`GeoMap.tsx`)
.
### Capas Territoriales y de Registro
* **Registros mineros (`records` y `polygons`):** Ubicación y polígonos de operación diferenciados por estado administrativo (`ADMIN_STATUS`).
* **Denuncias ciudadanas (`reports`):** Reportes territoriales no verificados con código de seguimiento.
* **Observaciones satelitales (`satellites`):** Registros de analistas y detecciones automatizadas.
* **Alertas territoriales (`alerts`):** Incidentes priorizados por nivel de alerta.
* **Documentos fuente (`sourceDocs`):** Referencias institucionales geolocalizadas.
* **Límites municipales (`departments`):** Cartografía ligera ADM3 de Bolivia (`/brand/bolivia_adm3_ligero.geojson`).
* **Áreas protegidas (`protectedAreas`) y Ríos (`rivers`):** Capas de contexto ambiental e hidrográfico.

### Capas Satelitales Multimodales — Desafío 04 (`ORO-4.2`)
Cargadas desde `/brand/desafio4_bolivia_zonas.geojson` y controlables individualmente:

| Clave de capa | Nombre en visor | Descripción | Color de referencia |
| :--- | :--- | :--- | :--- |
| `desafio4Persistente` | Focos Persistentes (2022–2026) | Zonas con huella de suelo expuesto/actividad detectada tanto en 2022 como en 2026. | `#f59e0b` / `#d97706` |
| `desafio4Nuevo` | Expansión Nueva (2022–2026) | Frentes de expansión aparecidos en 2026 respecto a la línea base 2022. | `#ef4444` / `#b91c1c` |
| `desafio4Sar` | Anomalías Radar SAR | Detecciones Sentinel-1 VV sobre agua/cauce lodoso (operativo bajo nubosidad). | `#38bdf8` / `#0284c7` |
| `desafio4Prioridad` | Índice de Prioridad ORO-4.2 | Mapa coroplético graduado de $0$ a $100$ combinando riesgo ambiental y valor territorial. | `#fef08a` a `#7f1d1d` |

---

## Metodología Satelital (Google Earth Engine)

El motor nacional implementado en Google Earth Engine evalúa el territorio boliviano (`[-69.65, -22.90, -57.45, -9.68]`) a escala de $100\text{ m}$ (`tileScale: 8`) en celdas de $5\text{ km} \times 5\text{ km}$ (`EPSG:3857`):

1. **Corredor fluvial y exclusión urbana:**
   * Elevación sobre el drenaje más cercano (`MERIT/Hydro/v1_0_1`): $\text{HAND} < 35\text{ m}$.
   * Agua histórica (`JRC/GSW1_4/GlobalSurfaceWater`): `max_extent` con radio de influencia de $300\text{ m}$.
   * Exclusión de zonas urbanas (`ESA/WorldCover/v200`): clase $\ne 50$.
2. **Óptico Multitemporal (`COPERNICUS/S2_SR_HARMONIZED`):**
   * Compuestos de mediana en época seca (mayo–septiembre de 2022 y 2026), escenas con nubosidad $< 50\%$, enmascaramiento de nubes y sombras mediante banda `SCL` y filtro de brillo extremo ($B_2 < 2500$).
   * **Huella de suelo expuesto / actividad:** píxeles dentro del corredor fluvial no urbano con $\text{NDVI} < 0.30$, $\text{BSI} > 0.02$ y $\text{MNDWI} < 0.05$.
   * **Turbidez del agua (NDTI):** calculada sobre agua y cauce lodoso ($\text{MNDWI}_{2026} > -0.12$ o agua JRC):
     $$\text{NDTI} = \frac{B_4 - B_3}{B_4 + B_3}$$
3. **Radar SAR (`COPERNICUS/S1_GRD`):**
   * Escenas en modo `IW`, polarización `VV` (junio–noviembre de 2026). Se marcan anomalías donde $\text{VV} > -9\text{ dB}$ sobre la máscara de agua/cauce lodoso.
4. **Índices de Priorización por Celda ($5\text{ km} \times 5\text{ km}$):**
   * Se filtran celdas con `ha_persistente > 5` y se conservan las 120 celdas de mayor prioridad nacional:
     $$\text{Riesgo} = \min\!\left(40 \cdot \min\!\left(\frac{\text{ha\_persistente}}{120}, 1\right) + 25 \cdot \min\!\left(\frac{\text{ha\_nuevo}}{100}, 1\right) + 20 \cdot \frac{\text{clamp}(\text{NDTI}, 0, 0.30)}{0.30} + 15 \cdot \min\!\left(\frac{\text{pixeles\_sar}}{150}, 1\right),\, 100\right)$$
     $$\text{Valor} = \min\!\left(\frac{\text{ha\_persistente} + 0.8 \cdot \text{ha\_pasivo} + 0.4 \cdot \text{ha\_nuevo}}{180} \cdot 100,\, 100\right)$$
     $$\text{Prioridad Total} = 0.6 \cdot \text{Riesgo} + 0.4 \cdot \text{Valor}$$

### Esquema de Propiedades (`desafio4_bolivia_zonas.geojson`)
Cada polígono exportado incluye en `properties`:
* `tipo_capa`: `'foco_persistente'` | `'expansion_nueva'` | `'sar_anomalia'`
* `prioridad_total`: índice combinado ($0$–$100$)
* `riesgo_indice`: componente de riesgo ($0$–$100$)
* `valor_indice`: componente de magnitud/pasivo ($0$–$100$)
* `ha_persistente`, `ha_nuevo`, `ha_pasivo`: superficie estimada en hectáreas
* `ndti_turbidez`: media de turbidez NDTI en la celda
* `pixeles_sar`: conteo de píxeles con anomalía radar SAR

---

## Estructura del Repositorio

```text
geoalerta-bolivia/
├── backend/                     # Servicios, migraciones y scripts en Python
│   ├── app/
│   ├── db/migrations/
│   ├── scripts/                 # Scripts de procesamiento / GEE
│   ├── tests/
│   ├── main.py
│   └── requirements.txt
├── docs/                        # Documentación técnica del proyecto
├── public/
│   └── brand/                   # Archivos GeoJSON estáticos servidos en /brand/
│       ├── bolivia_adm3_ligero.geojson
│       └── desafio4_bolivia_zonas.geojson
├── src/
│   ├── components/
│   │   └── GeoMap.tsx           # Visor cartográfico Leaflet y leyenda
│   ├── data/
│   │   └── boliviaGeo.ts        # Geometrías de referencia y centro de Bolivia
│   ├── domain/
│   │   └── catalogs.ts          # Catálogos de estados, colores y prioridades
│   └── types/
│       └── domain.ts            # Tipos TypeScript del dominio
├── index.html
├── package.json
├── tailwind.config.cjs
├── tsconfig.json
└── vite.config.ts
```

---

## Instalación y Ejecución Local

### 1. Frontend (React + Vite + TypeScript)

```bash
# Instalar dependencias
npm install

# Ejecutar en modo desarrollo
npm run dev

# Compilar versión de producción (verificación previa a Vercel)
npm run build
```

#### Variables de entorno opcionales (`.env`)
```env
VITE_TILE_URL=https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png
VITE_TILE_ATTRIBUTION=&copy; OpenStreetMap contributors
```

### 2. Backend (Python)

```bash
cd backend
pip install -r requirements.txt
python main.py
```

---

## Flujo para Actualizar las Capas Satelitales

1. Ejecutar el script nacional en el **Code Editor de Google Earth Engine** y lanzar la tarea `desafio4_bolivia_zonas` desde la pestaña **Tasks** (formato `GeoJSON`, carpeta `Gold4Good_Exports` en Google Drive).
2. Descargar `desafio4_bolivia_zonas.geojson` y, opcionalmente, filtrar las celdas para conservar únicamente las que intersectan el límite nacional de Bolivia:
   ```bash
   python -c "import json; from shapely.geometry import shape; from shapely.ops import unary_union; bol=unary_union([shape(f['geometry']).buffer(0) for f in json.load(open('public/brand/bolivia_adm3_ligero.geojson', encoding='utf-8'))['features']]); d=json.load(open('desafio4_bolivia_zonas.geojson', encoding='utf-8')); d['features']=[f for f in d['features'] if shape(f['geometry']).intersects(bol)]; json.dump(d, open('public/brand/desafio4_bolivia_zonas.geojson','w', encoding='utf-8'), separators=(',',':')); print('Celdas en Bolivia:', len(d['features']))"
   ```
3. Verificar que el archivo final esté ubicado en **`public/brand/desafio4_bolivia_zonas.geojson`** y probar localmente con `npm run dev`.
4. Hacer `commit` y `push` a GitHub para disparar el despliegue automático en **Vercel** (comando de build `npm run build`, directorio de salida `dist`).

---

## Stack Tecnológico

* **Frontend:** React, TypeScript, Vite, Tailwind CSS, Leaflet.
* **Geoprocesamiento:** Google Earth Engine (Sentinel-2 SR Harmonized, Sentinel-1 GRD SAR, MERIT Hydro, JRC Global Surface Water, ESA WorldCover), Python (`shapely`).
* **Infraestructura y Despliegue:** GitHub + Vercel.
