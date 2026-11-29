# GeoAlerta Bolivia

**Información territorial para actuar a tiempo.**

Plataforma web de inteligencia territorial, monitoreo satelital 2D/3D y priorización operativa para la minería aurífera aluvial en Bolivia (Desafío **ORO-4.2**). **GeoAlerta Bolivia** cierra la brecha entre la **detección satelital**, la **evaluación de riesgo ambiental y valor recuperable**, y la **acción verificable en campo**.

> **Demo en producción (Vercel):** `[Pega aquí tu enlace de Vercel, ej. https://geoalerta-bolivia.vercel.app]`  
> **Guía rápida para el jurado:** Al ingresar a la plataforma, haz clic en el botón **`Demo 60s`** en la barra superior derecha para ejecutar el recorrido automático completo por las 15 escenas clave (usa `Espacio` para avanzar o `P` para pausar).

---

## 1. Problema y propuesta de valor

El monitoreo de la minería aurífera aluvial en Bolivia enfrenta tres cuellos de botella críticos: la **nubosidad amazónica** que bloquea sensores ópticos, la **falta de priorización territorial** para desplegar brigadas con presupuestos limitados y el **desacople entre denuncias, registros y evidencia espacial**.

**GeoAlerta Bolivia** resuelve estos retos integrando:
1. **Escala nacional:** Priorización de **89 zonas críticas** (celdas de $5\,\text{km}$) cruzando persistencia minera, expansión 2022–2026, turbidez fluvial y radar sin nubes.
2. **Zona piloto de alta precisión (Tipuani–Mapiri–Kaka):** Modelamiento en **relieve 3D**, comparador multitemporal (2022 vs. 2026) y priorización de los **Top 15 cuadrantes** ($1.5\,\text{km}$).
3. **De la alerta a la acción rentable:** Matriz **Riesgo Ambiental ($\text{Hg}$) vs. Valor Recuperable**, simulador paramétrico de reprocesamiento gravimétrico libre de mercurio y exportación directa de rutas **`.gpx`** y **`.csv`** para brigadas en campo.

---

## 2. Funcionalidades principales

### Inteligencia Geoespacial y Motor ORO-4.2
* **Visor 2D y Relieve 3D intercambiable:** Combina **Leaflet** (2D) y **MapLibre GL JS** (3D WebGL) con elevación de terreno abierta (*AWS Terrarium*) e imagen satelital (*Esri World Imagery*), proyectando overlays ráster sobre los cañones fluviales y extruyendo columnas 3D proporcionales al índice de prioridad.
* **Recorrido Global `Demo 60s`:** Controlador automatizado en la barra superior que recorre acceso por roles, dashboard, mapa nacional con fichas, cambio de capas ORO-4.2, vuelo 3D al AOI, comparador, simulador y todos los módulos operativos en 60 segundos.
* **Tour Guiado ORO-4.2 (4 pasos):** Recorrido interactivo dentro del mapa territorial que controla cámara, modo 2D/3D y encendido automático de capas.
* **Comparador de Cortina (Swipe 2022 vs. 2026):** Modal interactivo con 4 modos alineados al píxel:
  * Óptico Sentinel-2 (2022 vs. 2026)
  * Sentinel-2 (2026) vs. Turbidez fluvial ($\text{NDTI}$)
  * Sentinel-2 (2026) vs. Riesgo ambiental de $\text{Hg}$ + Pasivos en reposo
  * Óptico Sentinel-2 vs. Radar Sentinel-1 ($\text{VV}$, operación sin nubes)
* **Matriz Riesgo vs. Valor y Simulador de Reprocesamiento Limpio:**
  * Gráfico interactivo de 4 cuadrantes para los Top 15 sitios (`CRITICO_REPROCESABLE`, `ALTO_RIESGO_CONTENCION`, `OPORTUNIDAD_REPROCESO`, `MONITOREO`) con vuelo directo al mapa y protocolos de brigada.
  * Calculadora paramétrica que estima el oro recuperable limpio ($\text{Au}$ en $\text{kg}$ y $\text{USD}$) y el mercurio evitado ($\text{kg}$ de $\text{Hg}$) a partir del volumen de colas ($\text{m}^3$).
  * Exportación al vuelo en formato **`.gpx`** (compatible offline con Garmin, OsmAnd y Gaia GPS), **`.csv`** y enlace directo a **Google Maps**.

### Plataforma Integral de Gestión Territorial
* **Inicio / Dashboard:** Indicadores consolidados de registros mineros, alertas activas y denuncias pendientes.
* **Registros Mineros:** Padrón filtrable por departamento, provincia, municipio, tipo de minería, situación administrativa y verificación documental.
* **Denuncias Ciudadanas:** Portal público con código de seguimiento y bandeja institucional de validación.
* **Observaciones Satelitales e Información Institucional:** Historial de detecciones y catálogo de respaldos documentales.
* **Análisis Territorial, Alertas, Informes y Administración:** Estadísticas departamentales, gestión de alertas prioritarias, generación de reportes y control de roles/auditoría.

---

## 3. Metodología satelital (Motor ORO-4.2)

El procesamiento satelital se construyó en **Google Earth Engine (GEE)** utilizando datos abiertos de la Agencia Espacial Europea (ESA) y capas hidrográficas globales:

* **Sensores ópticos (Sentinel-2):** Cálculo de índices espectrales ($\text{NDVI}$, $\text{MNDWI}$, $\text{BSI}$ y turbidez en agua $\text{NDTI}$) para distinguir frentes activos, expansión 2022–2026 y pasivos/colas en reposo.
* **Radar de apertura sintética (Sentinel-1 SAR, banda $\text{VV}$):** Detección de anomalías operativas sobre cauces incluso bajo cobertura nubosa persistente.
* **Confinamiento topográfico y filtros:** Restricción al corredor fluvial mediante *MERIT Hydro* y *JRC* ($\text{HAND} < 35\,\text{m}$) y exclusión de áreas urbanas (*ESA WorldCover*).
* **Fórmula de priorización compuesta:**

$$\text{Prioridad Total} = 0.60 \times \text{Índice de Riesgo Ambiental (Hg)} + 0.40 \times \text{Índice de Valor Recuperable}$$

* **Estimación conservadora de volumen de colas:** Calculada sobre el $20\%$ del área intervenida con un espesor promedio referencial de $1.5\,\text{m}$ ($\text{m}^3$), destinada a priorizar el muestreo metalúrgico y ambiental en terreno.

---

## 4. Arquitectura y stack tecnológico

| Capa | Tecnologías |
| :--- | :--- |
| **Frontend** | React 18, TypeScript, Vite, Tailwind CSS, Lucide Icons |
| **Cartografía 2D y 3D** | Leaflet (2D), MapLibre GL JS (3D WebGL), AWS Terrarium DEM, Esri World Imagery, OSM |
| **Procesamiento Satelital** | Google Earth Engine (Sentinel-2, Sentinel-1 SAR, MERIT Hydro, JRC, ESA WorldCover) |
| **Datos Geoespaciales** | GeoJSON (WGS84 / EPSG:4326), Overlays Ráster PNG georreferenciados, CSV y generación dinámica de GPX |
| **Despliegue** | Vercel (CI/CD conectado a GitHub) |

### Estructura principal del repositorio

```text
├── public/
│   └── brand/
│       ├── bolivia_adm3_ligero.geojson       # Límites territoriales ligeros
│       ├── desafio4_bolivia_zonas.geojson    # 89 celdas nacionales priorizadas (ORO-4.2)
│       └── piloto/
│           ├── s2_2022.png / s2_2026.png     # Óptico Sentinel-2 (Tipuani-Mapiri-Kaka)
│           ├── ndti_2026.png                 # Turbidez fluvial NDTI
│           ├── s1_vv_2026.png                # Radar Sentinel-1 VV sin nubes
│           ├── riesgo_hg_2026.png            # Mapa de calor de riesgo ambiental Hg
│           ├── pasivos_2026.png              # Colas y pasivos en reposo
│           ├── top15_cuadrantes.geojson      # Top 15 sitios priorizados con métricas
│           └── top15_sitios.csv              # Coordenadas GPS operativas
└── src/
    ├── components/
    │   ├── AppShell.tsx                      # Navegación global y lanzador Demo 60s
    │   ├── Demo60sController.tsx             # Orquestador automático de 15 escenas (60s)
    │   ├── GeoMap.tsx                        # Visor territorial 2D (Leaflet)
    │   ├── GeoMap3D.tsx                      # Visor territorial 3D con terreno y extrusión (MapLibre)
    │   ├── GuidedTourORO42.tsx               # Tour interactivo de 4 pasos en el mapa
    │   ├── PilotoSwipeModal.tsx              # Comparador de cortina 2022 vs. 2026
    │   └── Oro42DecisionModal.tsx            # Matriz Riesgo/Valor, Simulador y exportación GPX
    └── pages/
        ├── MapaPage.tsx                      # Integración de filtros, capas, 2D/3D y modales
        └── ...                               # Dashboard, Registros, Denuncias, Análisis, Alertas, Informes
```

---

## 5. Instalación y ejecución local

Requisitos previos: **Node.js 18+** y **npm**.

```bash
# 1. Clonar el repositorio
git clone https://github.com/deiivid-88/geoalerta-bolivia.git
cd geoalerta-bolivia

# 2. Instalar dependencias
npm install

# 3. Ejecutar en entorno de desarrollo
npm run dev

# 4. Compilar para producción
npm run build
```

---

## 6. Costos, escalabilidad y sostenibilidad

Al operar sobre datos satelitales abiertos de Copernicus/ESA y software open-source, **GeoAlerta Bolivia** elimina **$0 en licencias de imágenes satelitales comerciales** (ahorro estimado superior a $\$50{,}000\,\text{USD/año}$ frente a esquemas propietarios).

| Escenario | Alcance | Estimación referencial (USD) |
| :--- | :--- | :--- |
| **Prototipo actual** | Hosting web, capas preprocesadas y datos abiertos | $\$0 - \$45 / \text{mes}$ |
| **Piloto operativo (6 meses)** | Infraestructura nube + validación en campo (Top 15) + laboratorio de $\text{Hg}$ | $\$8{,}500 - \$14{,}000$ *(costo directo)* / $\$22{,}000 - \$38{,}000$ *(consultoría llave en mano)* |
| **Suscripción municipal (Multi-tenant)** | Espacio dedicado por municipio/mancomunidad + actualización satelital mensual | $\$1{,}200 - \$2{,}400 / \text{año}$ *(más laboratorio local opcional)* |
| **Operación nacional sostenida** | Monitoreo continuo del país, equipo técnico y validaciones trimestrales | $\$35{,}000 - \$56{,}000 / \text{año}$ |

**Modelo de sostenibilidad:** Con **20 municipios o mancomunidades** suscritas (financiables con una fracción mínima de sus regalías mineras), el sistema cubre el $100\%$ de su operación nacional y habilita acceso gratuito para municipios pequeños y comunidades vulnerables.

---

## 7. Transparencia metodológica y notas técnicas

* **Carácter referencial:** Los límites administrativos, áreas protegidas y cauces mostrados en el visor son referenciales y no sustituyen la cartografía oficial ni las resoluciones administrativas de las autoridades competentes.
* **Validación en terreno:** Los resultados del simulador económico y del índice de riesgo de $\text{Hg}$ constituyen pre-estimaciones paramétricas satelitales orientadas a focalizar inspecciones; los valores definitivos requieren muestreo ambiental y ensayos metalúrgicos en campo.
* **Uso responsable de IA:** Durante el desarrollo se emplearon herramientas de IA generativa (**Claude** para el diseño y estructuración del dashboard/interfaz web y **Gemini** para el ajuste de scripts de Google Earth Engine, integración cartográfica 2D/3D, depuración y documentación), validando manualmente cada capa en GEE, visores GeoJSON y compilaciones de producción en Vercel.
