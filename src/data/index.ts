import type { Character, MonumentOrCity } from '@/types/bible';
import { ERA1_CHARACTERS } from './era1_patriarchs';
import { ERA2_CHARACTERS } from './era2_exodus_judges';
import { ERA3_CHARACTERS } from './era3_kingdoms_prophets';
import { ERA4_CHARACTERS } from './era4_exile_return';
import { ERA5_CHARACTERS } from './era5_new_testament';
import { MONUMENTS } from './monuments_cities';

export { ERAS, ROLE_META, REGION_LABELS } from './eras';
export { MONUMENTS };
export { RELATIONS } from './relations';

export const ALL_CHARACTERS: Character[] = [
  ...ERA1_CHARACTERS,
  ...ERA2_CHARACTERS,
  ...ERA3_CHARACTERS,
  ...ERA4_CHARACTERS,
  ...ERA5_CHARACTERS,
];

const CHARACTER_INDEX = new Map(ALL_CHARACTERS.map((c) => [c.id, c]));
const MONUMENT_INDEX = new Map(MONUMENTS.map((m) => [m.id, m]));

export const getCharacterById = (id: string): Character | undefined => CHARACTER_INDEX.get(id);
export const getMonumentById = (id: string): MonumentOrCity | undefined => MONUMENT_INDEX.get(id);

/** Validación de integridad en desarrollo: etapas en orden cronológico y coordenadas válidas. */
if (import.meta.env.DEV) {
  for (const c of ALL_CHARACTERS) {
    c.waypoints.forEach((w, i) => {
      const prev = c.waypoints[i - 1];
      if (prev && w.year < prev.year) console.warn(`[datos] ${c.id}: etapa ${w.step} fuera de orden`);
      if (Math.abs(w.lat) > 90 || Math.abs(w.lng) > 180) console.warn(`[datos] ${c.id}: coordenada inválida`);
    });
  }
}
