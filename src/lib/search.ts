import type { Character, CharacterRole, EraId, MonumentOrCity, Waypoint } from '@/types/bible';
import { ALL_CHARACTERS, MONUMENTS } from '@/data';

export const normalize = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim();

export interface EventHit {
  character: Character;
  waypoint: Waypoint;
  index: number;
}

export interface ScriptureHit {
  character: Character;
  ref: string;
  /** Índice de etapa si el pasaje pertenece al recorrido. */
  index: number | null;
}

export interface SearchResults {
  characters: Character[];
  places: MonumentOrCity[];
  events: EventHit[];
  scriptures: ScriptureHit[];
}

export function filterCharacters(era: EraId | 'all', role: CharacterRole | 'all'): Character[] {
  return ALL_CHARACTERS.filter((c) => (era === 'all' || c.era === era) && (role === 'all' || c.role === role));
}

/** Búsqueda instantánea por personaje, ciudad, libro bíblico o evento (insensible a tildes). */
export function searchAll(query: string, era: EraId | 'all', role: CharacterRole | 'all'): SearchResults {
  const pool = filterCharacters(era, role);
  const q = normalize(query);
  if (!q) return { characters: pool, places: [], events: [], scriptures: [] };

  const characters = pool.filter(
    (c) => normalize(c.name).includes(q) || normalize(c.hebrewOrGreekName).includes(q) || normalize(c.role).includes(q),
  );

  const places = MONUMENTS.filter((m) => normalize(m.name).includes(q) || normalize(m.modernName).includes(q));

  const events: EventHit[] = [];
  const scriptures: ScriptureHit[] = [];
  for (const c of pool) {
    c.waypoints.forEach((w, index) => {
      if (normalize(w.eventTitle).includes(q) || normalize(w.locationName).includes(q)) {
        events.push({ character: c, waypoint: w, index });
      }
      if (normalize(w.scriptureRef).includes(q)) scriptures.push({ character: c, ref: w.scriptureRef, index });
    });
    c.relatedScriptures?.forEach((s) => {
      if (normalize(s.ref).includes(q)) scriptures.push({ character: c, ref: s.ref, index: null });
    });
  }

  return { characters, places, events: events.slice(0, 30), scriptures: scriptures.slice(0, 30) };
}

export const initials = (name: string) =>
  name
    .replace(/\(.*\)/, '')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0])
    .join('')
    .toUpperCase();
