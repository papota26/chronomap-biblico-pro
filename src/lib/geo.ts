import type { Character, MonumentOrCity, MonumentStatus, Year } from '@/types/bible';

export type LatLng = [number, number];

/**
 * Entre dos etapas el personaje permanece en la primera y sólo viaja durante los
 * últimos años del intervalo (hasta este máximo). Así un personaje que vive 40 años en
 * Madián no aparece "caminando" cuatro décadas por el desierto.
 */
export const TRAVEL_YEARS = 2;

export const isAliveAt = (c: Character, year: Year): boolean => year >= c.birthYear && year <= c.deathYear;

/** Años transcurridos entre dos fechas, teniendo en cuenta que no existe el año 0. */
export const yearsBetween = (from: Year, to: Year): number => to - from - (from < 0 && to > 0 ? 1 : 0);

/** Índice de la última etapa alcanzada en `year` (-1 si es anterior a la primera). */
export function stepIndexAtYear(c: Character, year: Year): number {
  let idx = -1;
  c.waypoints.forEach((w, i) => {
    if (w.year <= year) idx = i;
  });
  return idx;
}

const travelStart = (aYear: Year, bYear: Year) => bYear - Math.min(bYear - aYear, TRAVEL_YEARS);

/**
 * Posición del personaje en un año dado. Si se conoce la etapa activa (navegación guiada)
 * y coincide con el año, se usa su coordenada exacta: varias etapas pueden compartir año.
 */
export function positionAt(c: Character, year: Year, stepHint?: number | null): LatLng {
  const wps = c.waypoints;
  if (!wps.length) return [0, 0];
  if (stepHint != null && stepHint >= 0 && wps[stepHint] && wps[stepHint].year === year) {
    return [wps[stepHint].lat, wps[stepHint].lng];
  }
  const first = wps[0];
  const last = wps[wps.length - 1];
  if (year <= first.year) return [first.lat, first.lng];
  if (year >= last.year) return [last.lat, last.lng];
  for (let i = 0; i < wps.length - 1; i++) {
    const a = wps[i];
    const b = wps[i + 1];
    if (year >= a.year && year < b.year) {
      const start = travelStart(a.year, b.year);
      if (year <= start) return [a.lat, a.lng];
      const t = (year - start) / (b.year - start);
      return [a.lat + (b.lat - a.lat) * t, a.lng + (b.lng - a.lng) * t];
    }
  }
  return [last.lat, last.lng];
}

/** Descripción textual de dónde se encontraba el personaje en un año. */
export function locationLabelAt(c: Character, year: Year): string {
  const wps = c.waypoints;
  if (!wps.length) return 'ubicación desconocida';
  const i = stepIndexAtYear(c, year);
  if (i < 0) return `${wps[0].locationName} (aprox.)`;
  const a = wps[i];
  const b = wps[i + 1];
  if (!b || year === a.year) return a.locationName;
  const moving = coordKey(a.lat, a.lng) !== coordKey(b.lat, b.lng) && year > travelStart(a.year, b.year);
  return moving ? `de camino de ${a.locationName} a ${b.locationName}` : a.locationName;
}

/** Trazo recorrido hasta el año/etapa actual (para la ruta animada). */
export function traveledPath(c: Character, year: Year, stepHint?: number | null): LatLng[] {
  const step = stepHint ?? stepIndexAtYear(c, year);
  if (step < 0) return [];
  const pts: LatLng[] = c.waypoints.slice(0, step + 1).map((w) => [w.lat, w.lng]);
  pts.push(positionAt(c, year, stepHint));
  return pts;
}

/** Distancia ortodrómica en km. */
export function distanceKm([lat1, lng1]: LatLng, [lat2, lng2]: LatLng): number {
  const R = 6371;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

/** Estado del monumento (dorado activo / terracota en ruinas) en el año dado. */
export function monumentStatusAt(m: MonumentOrCity, year: Year): MonumentStatus {
  if (year < m.builtYear) return 'future';
  const events: { year: Year; status: Exclude<MonumentStatus, 'future'> }[] = [];
  if (m.destroyedYear != null) events.push({ year: m.destroyedYear, status: 'ruins' });
  if (m.rebuiltYear != null) events.push({ year: m.rebuiltYear, status: 'active' });
  m.laterHistory?.forEach((e) => events.push(e));
  events.sort((a, b) => a.year - b.year);
  let status: MonumentStatus = 'active';
  for (const e of events) if (year >= e.year) status = e.status;
  return status;
}

export const coordKey = (lat: number, lng: number) => `${lat.toFixed(2)},${lng.toFixed(2)}`;
