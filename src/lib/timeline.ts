import type { Year } from '@/types/bible';

export const MIN_YEAR: Year = -4200;
export const MAX_YEAR: Year = 100;

interface TimeSegment {
  y0: Year;
  y1: Year;
  p0: number;
  p1: number;
}

/**
 * Escala no lineal por tramos: más resolución visual en épocas densas
 * (Reino Unido, siglo I d.C.) y compresión de la era primigenia.
 */
export const TIME_SEGMENTS: TimeSegment[] = [
  { y0: -4200, y1: -2200, p0: 0.0, p1: 0.1 }, // Primigenia (Adán–Noé)
  { y0: -2200, y1: -1450, p0: 0.1, p1: 0.3 }, // Patriarcas y Egipto
  { y0: -1450, y1: -1050, p0: 0.3, p1: 0.42 }, // Éxodo y Jueces
  { y0: -1050, y1: -930, p0: 0.42, p1: 0.52 }, // Reino Unido (denso)
  { y0: -930, y1: -586, p0: 0.52, p1: 0.66 }, // Reino dividido y profetas
  { y0: -586, y1: -400, p0: 0.66, p1: 0.75 }, // Exilio y retorno
  { y0: -400, y1: -6, p0: 0.75, p1: 0.8 }, // Período intertestamentario
  { y0: -6, y1: 100, p0: 0.8, p1: 1.0 }, // Siglo I (denso)
];

export const clampYear = (y: Year): Year => Math.min(MAX_YEAR, Math.max(MIN_YEAR, y));

export function yearToPos(year: Year): number {
  const y = clampYear(year);
  for (const s of TIME_SEGMENTS) {
    if (y <= s.y1) return s.p0 + ((y - s.y0) / (s.y1 - s.y0)) * (s.p1 - s.p0);
  }
  return 1;
}

export function posToYear(pos: number): Year {
  const p = Math.min(1, Math.max(0, pos));
  for (const s of TIME_SEGMENTS) {
    if (p <= s.p1) return Math.round(s.y0 + ((p - s.p0) / (s.p1 - s.p0)) * (s.y1 - s.y0));
  }
  return MAX_YEAR;
}

export function formatYear(year: Year, compact = false): string {
  if (year < 0) return compact ? `${Math.abs(year)} a.C.` : `${Math.abs(year)} a.C.`;
  return `${year === 0 ? 1 : year} d.C.`;
}

export function formatSpan(a: Year, b: Year): string {
  if (a < 0 && b < 0) return `${Math.abs(a)}–${Math.abs(b)} a.C.`;
  return `${formatYear(a)} – ${formatYear(b)}`;
}

/** Marcas de referencia de la regla del dock. */
export const TIMELINE_TICKS: Year[] = [
  -4000, -2100, -1800, -1446, -1200, -1000, -586, -400, 30, 100,
];
