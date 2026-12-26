/**
 * Caché en memoria compartida para activos GeoJSON estáticos (/brand/*.geojson).
 * Deduplica solicitudes concurrentes y evita volver a descargar el mismo GeoJSON
 * al navegar entre Dashboard, Mapa y modales.
 */
const cache = new Map<string, Promise<unknown>>();

export function fetchJsonCached<T = unknown>(url: string): Promise<T | null> {
  const existing = cache.get(url);
  if (existing) return existing as Promise<T | null>;

  const promise = fetch(url)
    .then((res) => (res.ok ? (res.json() as Promise<T>) : null))
    .catch(() => null)
    .then((data) => {
      // No cachear fallos transitorios para permitir reintento en un montaje posterior.
      if (data === null) cache.delete(url);
      return data;
    });

  cache.set(url, promise);
  return promise;
}
