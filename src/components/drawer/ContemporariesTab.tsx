import { useMemo, useState } from 'react';
import { ChevronDown, Clock, MapPin, MessagesSquare, Navigation } from 'lucide-react';
import type { Character } from '@/types/bible';
import { ROLE_META } from '@/data';
import { useChronoStore } from '@/store/useChronoStore';
import { contemporariesOf, generateQA, neighborsInTime, relationsOf, type QA } from '@/lib/contemporaries';
import { isAliveAt, locationLabelAt, positionAt } from '@/lib/geo';
import { formatSpan, formatYear } from '@/lib/timeline';
import { initials } from '@/lib/search';
import { isMobileNow } from '@/lib/useIsMobile';

const KIND_META: Record<QA['kind'], { label: string; className: string }> = {
  tiempo: { label: 'Tiempo', className: 'bg-gold/20 text-gold-dark' },
  relación: { label: 'Relación', className: 'bg-terracotta/15 text-terracotta' },
  lugar: { label: 'Lugar', className: 'bg-[#2F6F73]/15 text-[#2F6F73]' },
  encuentro: { label: 'Encuentro', className: 'bg-[#5B6FA8]/15 text-[#5B6FA8]' },
};

export function ContemporariesTab({ c }: { c: Character }) {
  const year = useChronoStore((s) => s.currentYear);
  const setYear = useChronoStore((s) => s.setYear);
  const flyTo = useChronoStore((s) => s.flyTo);
  const selectCharacter = useChronoStore((s) => s.selectCharacter);
  const showAll = useChronoStore((s) => s.showAllActive);
  const toggleAll = useChronoStore((s) => s.toggleAllActive);
  const [filter, setFilter] = useState<QA['kind'] | 'all'>('all');

  const overlaps = useMemo(() => contemporariesOf(c), [c]);
  const qa = useMemo(() => generateQA(c), [c]);
  const neighbors = useMemo(() => neighborsInTime(c), [c]);
  const related = useMemo(() => new Set(relationsOf(c.id).map((r) => (r.a === c.id ? r.b : r.a))), [c]);

  // Año de referencia: el año actual si cae dentro de la vida del personaje.
  const inLife = year >= c.birthYear && year <= c.deathYear;
  const lifeLen = Math.max(1, c.deathYear - c.birthYear);
  const pct = (y: number) => ((Math.min(c.deathYear, Math.max(c.birthYear, y)) - c.birthYear) / lifeLen) * 100;
  const aliveNow = overlaps.filter((o) => isAliveAt(o.other, year));
  const visibleQA = filter === 'all' ? qa : qa.filter((x) => x.kind === filter);

  const locate = (o: Character, from: number, to: number) => {
    const y = inLife && isAliveAt(o, year) ? year : Math.round((from + to) / 2);
    if (y !== year) setYear(y);
    if (!showAll) toggleAll();
    const [lat, lng] = positionAt(o, y);
    flyTo(lat, lng, 8);
    if (isMobileNow()) useChronoStore.getState().setDrawerOpen(false);
  };

  return (
    <div className="space-y-5">
      <section>
        <h3 className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-gold-dark">
          <Clock className="h-3 w-3" /> Vivos durante su vida
        </h3>
        <p className="mt-1 text-[13px] leading-relaxed text-ink-soft">
          {overlaps.length === 0
            ? `Ningún otro personaje del atlas vivió entre ${formatYear(c.birthYear)} y ${formatYear(c.deathYear)}.`
            : `${overlaps.length} ${overlaps.length === 1 ? 'personaje vivió' : 'personajes vivieron'} durante la vida de ${c.name} (${formatSpan(c.birthYear, c.deathYear)}).`}
          {inLife && overlaps.length > 0 && (
            <>
              {' '}
              En <b className="text-ink">{formatYear(year)}</b> {aliveNow.length === 1 ? 'vivía' : 'vivían'} {aliveNow.length}.
            </>
          )}
        </p>

        {overlaps.length > 0 && (
          <div className="mt-3">
            {/* Eje de la vida del personaje */}
            <div className="mb-1 flex justify-between pl-[140px] text-[9px] tabular-nums text-ink-faint">
              <span>{formatYear(c.birthYear)}</span>
              <span>{formatYear(c.deathYear)}</span>
            </div>
            <ul className="space-y-1.5">
              {overlaps.map((o) => {
                const alive = isAliveAt(o.other, year);
                const color = ROLE_META[o.other.role].color;
                const refYear = inLife && alive ? year : Math.round((o.from + o.to) / 2);
                return (
                  <li key={o.other.id} className="rounded-xl bg-white/45 p-2">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => selectCharacter(o.other.id)}
                        className="flex w-[132px] shrink-0 items-center gap-1.5 text-left"
                        title={`Abrir la ficha de ${o.other.name}`}
                      >
                        <span
                          className="relative flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[9px] font-semibold text-white"
                          style={{ backgroundColor: color }}
                        >
                          {initials(o.other.name)}
                          {inLife && alive && <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full border border-sand bg-emerald-500" />}
                        </span>
                        <span className="truncate text-[12px] font-medium text-ink hover:underline">{o.other.name}</span>
                      </button>
                      {/* Barra de solapamiento sobre la vida del personaje */}
                      <div className="relative h-3 flex-1 rounded-full bg-ink/10" title={`Coinciden ${o.years} años: ${formatSpan(o.from, o.to)}`}>
                        <div
                          className={`absolute inset-y-0 rounded-full ${o.marginal ? 'opacity-40' : 'opacity-80'}`}
                          style={{ left: `${pct(o.from)}%`, width: `${Math.max(2, pct(o.to) - pct(o.from))}%`, backgroundColor: color }}
                        />
                        {inLife && <div className="absolute -inset-y-0.5 w-0.5 bg-terracotta" style={{ left: `${pct(year)}%` }} />}
                      </div>
                      <button
                        type="button"
                        onClick={() => locate(o.other, o.from, o.to)}
                        className="shrink-0 rounded-md p-1 text-ink-faint hover:bg-gold/20 hover:text-ink"
                        aria-label={`Ver a ${o.other.name} en el mapa`}
                        title="Ver en el mapa"
                      >
                        <Navigation className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <p className="mt-1 flex items-start gap-1 pl-[2px] text-[11px] leading-snug text-ink-soft">
                      <MapPin className="mt-[1px] h-3 w-3 shrink-0 text-ink-faint" />
                      <span>
                        <b className="font-medium text-ink">{formatYear(refYear)}:</b> {locationLabelAt(o.other, refYear)}
                        <span className="text-ink-faint">
                          {' '}
                          · {o.marginal ? `solapamiento dudoso (~${o.years} ${o.years === 1 ? 'año' : 'años'})` : `coinciden ${o.years} ${o.years === 1 ? 'año' : 'años'}`}
                          {related.has(o.other.id) && ' · relación directa'}
                        </span>
                      </span>
                    </p>
                  </li>
                );
              })}
            </ul>
            {!inLife && (
              <p className="mt-2 text-[11px] italic text-ink-faint">
                El año actual ({formatYear(year)}) está fuera de su vida: se muestra dónde estaba cada uno a mitad del período compartido.
              </p>
            )}
          </div>
        )}
      </section>

      {(neighbors.before || neighbors.after) && (
        <section className="grid grid-cols-2 gap-2">
          {neighbors.before && (
            <button type="button" onClick={() => selectCharacter(neighbors.before!.other.id)} className="rounded-xl bg-white/45 p-2.5 text-left hover:bg-white/70">
              <span className="block text-[10px] uppercase tracking-wider text-ink-faint">Justo antes</span>
              <span className="block text-sm font-medium text-ink">{neighbors.before.other.name}</span>
              <span className="block text-[11px] text-ink-soft">{neighbors.before.gap === 0 ? 'murió el año en que nació' : `murió ${neighbors.before.gap} ${neighbors.before.gap === 1 ? 'año' : 'años'} antes de su nacimiento`}</span>
            </button>
          )}
          {neighbors.after && (
            <button type="button" onClick={() => selectCharacter(neighbors.after!.other.id)} className="rounded-xl bg-white/45 p-2.5 text-left hover:bg-white/70">
              <span className="block text-[10px] uppercase tracking-wider text-ink-faint">Justo después</span>
              <span className="block text-sm font-medium text-ink">{neighbors.after.other.name}</span>
              <span className="block text-[11px] text-ink-soft">{neighbors.after.gap === 0 ? 'nació el año en que murió' : `nació ${neighbors.after.gap} ${neighbors.after.gap === 1 ? 'año' : 'años'} después de su muerte`}</span>
            </button>
          )}
        </section>
      )}

      <section>
        <h3 className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-gold-dark">
          <MessagesSquare className="h-3 w-3" /> Preguntas y respuestas
        </h3>
        <div className="mt-2 flex flex-wrap gap-1">
          {(['all', 'relación', 'tiempo', 'lugar', 'encuentro'] as const).map((k) => {
            const n = k === 'all' ? qa.length : qa.filter((x) => x.kind === k).length;
            if (n === 0) return null;
            return (
              <button
                key={k}
                type="button"
                onClick={() => setFilter(k)}
                aria-pressed={filter === k}
                className={`rounded-full px-2 py-0.5 text-[11px] transition ${filter === k ? 'bg-ink text-sand' : 'bg-white/50 text-ink-soft hover:bg-white'}`}
              >
                {k === 'all' ? 'Todas' : KIND_META[k].label} <span className="opacity-60">{n}</span>
              </button>
            );
          })}
        </div>
        <div className="mt-2 space-y-1.5">
          {visibleQA.map((item, i) => (
            <details key={`${filter}-${i}`} className="group rounded-xl bg-white/50 open:bg-white/75" open={i === 0}>
              <summary className="flex cursor-pointer list-none items-start gap-2 p-2.5 text-[13px] font-medium leading-snug text-ink">
                <span className={`mt-[1px] shrink-0 rounded px-1.5 py-[1px] text-[9px] font-semibold uppercase tracking-wider ${KIND_META[item.kind].className}`}>
                  {KIND_META[item.kind].label}
                </span>
                <span className="flex-1">{item.q}</span>
                <ChevronDown className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ink-faint transition group-open:rotate-180" />
              </summary>
              <p className="px-2.5 pb-2.5 font-serif text-[14px] leading-relaxed text-ink-soft">{item.a}</p>
            </details>
          ))}
        </div>
        <p className="mt-2 text-[10px] leading-relaxed text-ink-faint">
          Respuestas calculadas a partir de las fechas, las etapas y las relaciones del atlas. Las edades son aproximadas y dependen de la cronología adoptada.
        </p>
      </section>
    </div>
  );
}
