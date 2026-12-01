import type { Character, CharacterRelation, Year } from '@/types/bible';
import { ALL_CHARACTERS, getCharacterById, RELATIONS } from '@/data';
import { distanceKm, isAliveAt, locationLabelAt, yearsBetween } from './geo';
import { formatYear } from './timeline';

export interface Overlap {
  other: Character;
  from: Year;
  to: Year;
  years: number;
  /** Solapamiento tan corto que, con fechas aproximadas, puede no haber existido. */
  marginal: boolean;
}

/** Por debajo de este número de años, un solapamiento entre fechas no documentadas se considera dudoso. */
export const MARGINAL_YEARS = 10;

export interface Neighbor {
  other: Character;
  gap: number;
}

export interface Encounter {
  year: Year;
  place: string;
  title: string;
}

export interface QA {
  q: string;
  a: string;
  kind: 'tiempo' | 'relación' | 'lugar' | 'encuentro';
}

const plural = (n: number, s: string, p: string) => `${n} ${n === 1 ? s : p}`;
const span = (a: Year, b: Year) => (a < 0 && b < 0 ? `${Math.abs(a)} y ${Math.abs(b)} a.C.` : `${formatYear(a)} y ${formatYear(b)}`);
const years = (n: number) => plural(n, 'año', 'años');
/** Nombre corto para usar dentro de frases: "Santiago, hermano del Señor" → "Santiago". */
const sn = (c: Character) => c.name.replace(/\s*\(.*\)\s*$/, '').replace(/,.*$/, '').replace(/ de Nazaret$/, '');
/** Evita el doble punto cuando la frase termina en "a.C." o "d.C.". */
const sentence = (t: string) => (t.endsWith('.') ? t : `${t}.`);

export function overlapOf(a: Character, b: Character): Overlap | null {
  const from = Math.max(a.birthYear, b.birthYear);
  const to = Math.min(a.deathYear, b.deathYear);
  const years = yearsBetween(from, to);
  // Nacer el mismo año en que el otro muere no es coincidir: exigimos al menos un año completo.
  if (years < 1) return null;
  const bothDocumented = a.dateCertainty === 'documentada' && b.dateCertainty === 'documentada';
  return { other: b, from, to, years, marginal: years <= MARGINAL_YEARS && !bothDocumented };
}

/** Todos los personajes cuya vida se solapó con la de `c`, en orden de nacimiento. */
export function contemporariesOf(c: Character): Overlap[] {
  return ALL_CHARACTERS.filter((o) => o.id !== c.id)
    .map((o) => overlapOf(c, o))
    .filter((o): o is Overlap => o !== null)
    .sort((x, y) => x.other.birthYear - y.other.birthYear);
}

/** El personaje más cercano que murió antes de nacer `c`, y el más cercano que nació después de su muerte. */
export function neighborsInTime(c: Character): { before: Neighbor | null; after: Neighbor | null } {
  let before: Neighbor | null = null;
  let after: Neighbor | null = null;
  for (const o of ALL_CHARACTERS) {
    if (o.id === c.id) continue;
    if (o.deathYear <= c.birthYear) {
      const gap = yearsBetween(o.deathYear, c.birthYear);
      if (!before || gap < before.gap) before = { other: o, gap };
    } else if (o.birthYear >= c.deathYear) {
      const gap = yearsBetween(c.deathYear, o.birthYear);
      if (!after || gap < after.gap) after = { other: o, gap };
    }
  }
  return { before, after };
}

export const relationsOf = (id: string): CharacterRelation[] => RELATIONS.filter((r) => r.a === id || r.b === id);

/** Etapas de ambos personajes en el mismo lugar (≤ 20 km) y el mismo año (±1). */
export function encountersBetween(a: Character, b: Character): Encounter[] {
  const out: Encounter[] = [];
  const seen = new Set<string>();
  for (const wa of a.waypoints) {
    for (const wb of b.waypoints) {
      if (Math.abs(wa.year - wb.year) > 1) continue;
      if (distanceKm([wa.lat, wa.lng], [wb.lat, wb.lng]) > 20) continue;
      const key = `${wa.locationName}|${wa.year}`;
      if (seen.has(key)) continue;
      seen.add(key);
      out.push({ year: wa.year, place: wa.locationName, title: wa.eventTitle });
    }
  }
  return out.slice(0, 3);
}

/** Edad aproximada de `c` en `year`. */
export const ageAt = (c: Character, year: Year) => yearsBetween(c.birthYear, year);

/**
 * Genera preguntas y respuestas sobre relaciones y simultaneidad a partir de los datos.
 * Todo se deduce de las fechas, etapas y relaciones registradas, sin texto inventado.
 */
export function generateQA(c: Character): QA[] {
  const qa: QA[] = [];
  const overlaps = contemporariesOf(c);
  const related = new Set(relationsOf(c.id).map((r) => (r.a === c.id ? r.b : r.a)));

  // 1. Resumen de contemporáneos
  const solid = overlaps.filter((o) => !o.marginal);
  const marginal = overlaps.filter((o) => o.marginal);
  if (overlaps.length) {
    let a = solid.length
      ? `${plural(solid.length, 'personaje', 'personajes')} del atlas: ${solid.map((o) => sn(o.other)).join(', ')}.`
      : 'Ninguno con seguridad.';
    if (marginal.length)
      a += ` Con fechas aproximadas, ${marginal.map((o) => sn(o.other)).join(', ')} ${marginal.length === 1 ? 'solo coincide' : 'solo coinciden'} unos pocos años y ${marginal.length === 1 ? 'pudo' : 'pudieron'} no llegar a conocerse.`;
    qa.push({ kind: 'tiempo', q: `¿Quiénes vivieron al mismo tiempo que ${sn(c)}?`, a });
  } else {
    qa.push({
      kind: 'tiempo',
      q: `¿Coincidió ${sn(c)} con algún otro personaje del atlas?`,
      a: `No. Ninguno de los personajes registrados vivió durante su vida (${formatYear(c.birthYear)} – ${formatYear(c.deathYear)}).`,
    });
  }

  // 2. Relaciones documentadas (coincidan o no en el tiempo)
  for (const r of relationsOf(c.id)) {
    const other = getCharacterById(r.a === c.id ? r.b : r.a);
    if (!other) continue;
    const ov = overlapOf(c, other);
    let timing: string;
    if (ov && !ov.marginal) timing = ` Coincidieron en vida unos ${years(ov.years)} (entre ${span(ov.from, ov.to)}).`;
    else if (ov) timing = ` Según estas fechas aproximadas, sus vidas apenas se tocan (unos ${years(ov.years)}), así que pudieron no coincidir.`;
    else if (other.deathYear <= c.birthYear) {
      const g = yearsBetween(other.deathYear, c.birthYear);
      timing = g === 0 ? ` No llegaron a coincidir: ${sn(other)} murió aproximadamente el año en que nació ${sn(c)}.` : ` No coincidieron en vida: ${sn(other)} murió unos ${years(g)} antes de que naciera ${sn(c)}.`;
    } else {
      const g = yearsBetween(c.deathYear, other.birthYear);
      timing = g === 0 ? ` No llegaron a coincidir: ${sn(other)} nació aproximadamente el año en que murió ${sn(c)}.` : ` No coincidieron en vida: ${sn(other)} nació unos ${years(g)} después de la muerte de ${sn(c)}.`;
    }
    qa.push({ kind: 'relación', q: `¿Qué relación tenían ${sn(c)} y ${sn(other)}?`, a: r.text + timing + (r.ref ? ` (${r.ref})` : '') });
  }

  // 3. Coincidencia en el tiempo con cada contemporáneo (primero los relacionados)
  const ranked = [...overlaps].sort((x, y) => Number(related.has(y.other.id)) - Number(related.has(x.other.id)) || y.years - x.years);
  for (const o of ranked.slice(0, 10)) {
    const other = o.other;
    if (o.marginal) {
      qa.push({
        kind: 'tiempo',
        q: `¿Coincidieron ${sn(c)} y ${sn(other)}?`,
        a: `Apenas. Según las fechas aproximadas de esta cronología, ${other.birthYear > c.birthYear ? `${sn(other)} nació (${formatYear(other.birthYear)}) pocos años antes de la muerte de ${sn(c)} (${formatYear(c.deathYear)})` : `${sn(c)} nació (${formatYear(c.birthYear)}) pocos años antes de la muerte de ${sn(other)} (${formatYear(other.deathYear)})`}: un solapamiento de unos ${years(o.years)}. No hay constancia de que se conocieran y, con un pequeño ajuste de las fechas, podrían no haber coincidido.`,
      });
      continue;
    }
    let ages: string;
    if (other.birthYear < c.birthYear) ages = `Cuando ${sn(c)} nació, ${sn(other)} tenía unos ${years(ageAt(other, c.birthYear))}.`;
    else if (other.birthYear > c.birthYear) ages = `${sn(other)} nació cuando ${sn(c)} tenía unos ${years(ageAt(c, other.birthYear))}.`;
    else ages = 'Nacieron aproximadamente el mismo año.';
    let deaths = '';
    if (other.deathYear < c.deathYear)
      deaths = ` ${sn(other)} murió primero (${formatYear(other.deathYear)}); ${sn(c)} vivió unos ${years(yearsBetween(other.deathYear, c.deathYear))} más.`;
    else if (other.deathYear > c.deathYear)
      deaths = ` ${sn(c)} murió primero (${formatYear(c.deathYear)}); ${sn(other)} vivió unos ${years(yearsBetween(c.deathYear, other.deathYear))} más.`;
    else deaths = ' Murieron aproximadamente el mismo año.';
    qa.push({
      kind: 'tiempo',
      q: `¿Coincidieron ${sn(c)} y ${sn(other)}? ¿Durante cuánto tiempo?`,
      a: `Sí, durante unos ${years(o.years)}, ${sentence(`entre ${span(o.from, o.to)}`)} ${ages}${deaths}`,
    });

    const enc = encountersBetween(c, other);
    if (enc.length) {
      qa.push({
        kind: 'encuentro',
        q: `¿Estuvieron ${sn(c)} y ${sn(other)} en el mismo lugar?`,
        a: `Sí. ${enc.map((e) => `En ${e.place} hacia ${formatYear(e.year)} («${e.title}»)`).join('; ')}.`,
      });
    }
  }

  // 4. ¿Dónde estaba X cuando ocurrió un hecho clave de c?
  const scored = c.waypoints
    .map((w) => ({ w, alive: solid.filter((o) => isAliveAt(o.other, w.year) && ageAt(o.other, w.year) >= 1) }))
    .filter((s) => s.alive.length > 0)
    .sort((x, y) => y.alive.length - x.alive.length)
    .slice(0, 3);
  for (const { w, alive } of scored) {
    const others = [...alive].sort((x, y) => Number(related.has(y.other.id)) - Number(related.has(x.other.id))).slice(0, 2);
    for (const o of others) {
      const age = ageAt(o.other, w.year);
      qa.push({
        kind: 'lugar',
        q: `¿Dónde estaba ${sn(o.other)} cuando ocurrió «${w.eventTitle}» (${formatYear(w.year)})?`,
        a: `${sn(o.other)} tenía unos ${years(age)} y se encontraba en ${locationLabelAt(o.other, w.year)}, mientras ${sn(c)} estaba en ${w.locationName}.`,
      });
    }
  }

  // 5. Vecinos en el tiempo
  const { before, after } = neighborsInTime(c);
  if (before) {
    qa.push({
      kind: 'tiempo',
      q: `¿Quién vivió poco antes de ${sn(c)}, sin llegar a coincidir?`,
      a: before.gap === 0 ? `${sn(before.other)}, que murió (${formatYear(before.other.deathYear)}) aproximadamente el mismo año en que nació ${sn(c)}.` : `${sn(before.other)}, que murió (${formatYear(before.other.deathYear)}) unos ${years(before.gap)} antes de que naciera ${sn(c)}.`,
    });
  }
  if (after) {
    qa.push({
      kind: 'tiempo',
      q: `¿Quién nació poco después de la muerte de ${sn(c)}?`,
      a: after.gap === 0 ? `${sn(after.other)}, que nació (${formatYear(after.other.birthYear)}) aproximadamente el mismo año en que murió ${sn(c)}.` : `${sn(after.other)}, que nació (${formatYear(after.other.birthYear)}) unos ${years(after.gap)} después de la muerte de ${sn(c)}.`,
    });
  }

  // 6. Duración de su vida
  qa.push({
    kind: 'tiempo',
    q: `¿Cuántos años vivió ${sn(c)}?`,
    a: `Unos ${years(yearsBetween(c.birthYear, c.deathYear))} (${formatYear(c.birthYear)} – ${formatYear(c.deathYear)}), según una datación ${c.dateCertainty}.`,
  });

  return qa;
}
