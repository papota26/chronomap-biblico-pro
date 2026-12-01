import { useEffect, useMemo, useRef } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play, X } from 'lucide-react';
import { ERAS, getCharacterById } from '@/data';
import { PLAY_SPEEDS, useChronoStore, type PlaySpeed } from '@/store/useChronoStore';

const SPEED_LABEL: Record<PlaySpeed, string> = { 0.25: '¼×', 0.5: '½×', 1: '1×', 2: '2×', 4: '4×' };
import { formatYear, posToYear, TIMELINE_TICKS, yearToPos } from '@/lib/timeline';

const SLIDER_RES = 10000;
/** Fracción de la regla recorrida por segundo a velocidad 1× (~80 s de punta a punta). */
const BASE_RATE = 0.0125;

export function TimelineDock() {
  const year = useChronoStore((s) => s.currentYear);
  const setYear = useChronoStore((s) => s.setYear);
  const isPlaying = useChronoStore((s) => s.isPlaying);
  const togglePlaying = useChronoStore((s) => s.togglePlaying);
  const setPlaying = useChronoStore((s) => s.setPlaying);
  const speed = useChronoStore((s) => s.playSpeed);
  const setSpeed = useChronoStore((s) => s.setPlaySpeed);
  const selectedId = useChronoStore((s) => s.selectedCharacterId);
  const activeStep = useChronoStore((s) => s.activeStep);
  const nextStep = useChronoStore((s) => s.nextStep);
  const prevStep = useChronoStore((s) => s.prevStep);
  const goToStep = useChronoStore((s) => s.goToStep);
  const selectCharacter = useChronoStore((s) => s.selectCharacter);
  const leftOpen = useChronoStore((s) => s.leftPanelOpen);
  const drawerOpen = useChronoStore((s) => s.drawerOpen);

  const c = selectedId ? getCharacterById(selectedId) : undefined;
  const era = useMemo(() => [...ERAS].reverse().find((e) => year >= e.startYear && year <= e.endYear), [year]);

  // Bucle de reproducción: avanza en el espacio de posición (no de años) para que la
  // velocidad visual sea uniforme pese a la escala no lineal.
  const posRef = useRef(yearToPos(year));
  useEffect(() => {
    if (!isPlaying) posRef.current = yearToPos(year);
  }, [year, isPlaying]);
  useEffect(() => {
    if (!isPlaying) return;
    let raf = 0;
    let last = performance.now();
    if (posRef.current >= 0.999) posRef.current = 0;
    const tick = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      posRef.current = Math.min(1, posRef.current + dt * BASE_RATE * speed);
      const y = posToYear(posRef.current);
      if (y !== useChronoStore.getState().currentYear) setYear(y);
      if (posRef.current >= 1) {
        setPlaying(false);
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [isPlaying, speed, setYear, setPlaying]);

  const pos = yearToPos(year);
  const w = c && activeStep != null && activeStep >= 0 ? c.waypoints[activeStep] : undefined;
  const lifeL = c ? yearToPos(c.birthYear) : 0;
  const lifeR = c ? yearToPos(c.deathYear) : 0;

  return (
    <div
      className={`glass pointer-events-auto absolute bottom-3 z-[900] rounded-2xl px-3 pb-2 pt-2.5 transition-all duration-300 sm:px-4 ${drawerOpen ? 'max-sm:hidden' : ''} ${
        leftOpen ? 'left-3 sm:left-[354px]' : 'left-3'
      } ${drawerOpen ? 'right-3 lg:right-[434px]' : 'right-3'}`}
    >
      {/* Modo historia guiada */}
      {c && (
        <div className="mb-2 flex items-stretch gap-2 border-b border-gold/20 pb-2">
          <button
            type="button"
            onClick={prevStep}
            disabled={(activeStep ?? 0) <= 0}
            className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center gap-1 rounded-xl bg-white/50 px-2 text-xs font-medium text-ink hover:bg-white disabled:opacity-35 sm:px-3"
          >
            <ChevronLeft className="h-4 w-4" />
            <span className="hidden sm:inline">Etapa anterior</span>
          </button>
          <div className="min-w-0 flex-1 text-center">
            <div className="flex items-center justify-center gap-2 text-[10px] uppercase tracking-[0.14em] text-ink-faint">
              <span>{c.name}</span>
              <span>·</span>
              <span>
                {w ? `Etapa ${activeStep! + 1} de ${c.waypoints.length}` : `Antes de su recorrido (${c.waypoints.length} etapas)`}
              </span>
              <button type="button" onClick={() => selectCharacter(null)} className="-my-1.5 rounded p-2.5 hover:bg-ink/10 sm:my-0 sm:p-0.5" aria-label="Quitar selección">
                <X className="h-3 w-3" />
              </button>
            </div>
            {w ? (
              <>
                <p className="truncate font-display text-sm font-semibold text-ink">{w.eventTitle}</p>
                <p className="hidden truncate font-serif text-xs italic text-ink-soft md:block">
                  <b className="not-italic text-gold-dark">{w.scriptureRef}</b> — “{w.scriptureText}”
                </p>
              </>
            ) : (
              <p className="truncate font-serif text-sm italic text-ink-soft">Pulsa “Siguiente etapa” para comenzar el viaje.</p>
            )}
          </div>
          <button
            type="button"
            onClick={nextStep}
            disabled={activeStep != null && activeStep >= c.waypoints.length - 1}
            className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center gap-1 rounded-xl bg-gold px-2 text-xs font-semibold text-white shadow hover:bg-gold-dark disabled:opacity-35 sm:px-3"
          >
            <span className="hidden sm:inline">Siguiente etapa</span>
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 sm:flex-nowrap">
        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={togglePlaying}
            className="flex h-11 w-11 items-center justify-center rounded-full bg-ink text-sand shadow hover:bg-ink-soft sm:h-9 sm:w-9"
            aria-label={isPlaying ? 'Pausar' : 'Reproducir'}
          >
            {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="ml-0.5 h-4 w-4" />}
          </button>
          <label className="relative">
            <span className="sr-only">Velocidad de reproducción</span>
            <select
              value={speed}
              onChange={(e) => setSpeed(Number(e.target.value) as PlaySpeed)}
              className="cursor-pointer appearance-none rounded-md bg-transparent px-1.5 py-1 text-center text-[12px] font-semibold text-ink-soft hover:bg-white/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold/50"
              title="Velocidad de reproducción"
            >
              {PLAY_SPEEDS.map((v) => (
                <option key={v} value={v}>
                  {SPEED_LABEL[v]}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="min-w-0 flex-1 sm:w-[120px] sm:flex-none">
          <div className="font-display text-lg font-semibold leading-none tabular-nums text-ink sm:text-xl">{formatYear(year)}</div>
          <div className="mt-0.5 truncate text-[10px] uppercase tracking-wider" style={{ color: era?.color }}>
            {era?.name ?? '—'}
          </div>
        </div>

        {/* Regla temporal */}
        <div className="relative w-full min-w-0 pb-4 pt-1 sm:w-auto sm:flex-1">
          <div className="relative h-9 sm:h-7">
            {/* Bandas de eras */}
            <div className="absolute inset-x-0 top-1/2 h-2 -translate-y-1/2 overflow-hidden rounded-full bg-ink/10">
              {ERAS.map((e) => (
                <div
                  key={e.id}
                  className="absolute inset-y-0 opacity-70"
                  style={{
                    left: `${yearToPos(e.startYear) * 100}%`,
                    width: `${(yearToPos(e.endYear) - yearToPos(e.startYear)) * 100}%`,
                    backgroundColor: e.color,
                  }}
                  title={e.fullName}
                />
              ))}
            </div>
            {/* Vida del personaje y etapas */}
            {c && (
              <>
                <div
                  className="absolute top-0 h-1.5 rounded-full bg-ink/70"
                  style={{ left: `${lifeL * 100}%`, width: `${Math.max(0.4, (lifeR - lifeL) * 100)}%` }}
                  title={`Vida de ${c.name}`}
                />
                {c.waypoints.map((wp, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => goToStep(i)}
                    className={`absolute bottom-0 z-10 h-2.5 w-1.5 -translate-x-1/2 rounded-sm [@media(pointer:coarse)]:pointer-events-none ${i === activeStep ? 'bg-terracotta' : 'bg-gold-dark/80 hover:bg-terracotta'}`}
                    style={{ left: `${yearToPos(wp.year) * 100}%` }}
                    title={`${i + 1}. ${wp.eventTitle} (${formatYear(wp.year)})`}
                    aria-label={`Etapa ${i + 1}: ${wp.eventTitle}`}
                  />
                ))}
              </>
            )}
            {/* Indicador y slider nativo (accesible por teclado) */}
            <div className="pointer-events-none absolute top-0 h-full w-0.5 -translate-x-1/2 bg-terracotta" style={{ left: `${pos * 100}%` }} />
            <input
              type="range"
              min={0}
              max={SLIDER_RES}
              value={Math.round(pos * SLIDER_RES)}
              onChange={(e) => {
                if (isPlaying) setPlaying(false);
                setYear(posToYear(Number(e.target.value) / SLIDER_RES));
              }}
              aria-label="Año en la línea de tiempo"
              aria-valuetext={formatYear(year)}
              className="timeline-range absolute inset-0 h-full w-full"
            />
          </div>
          {/* Marcas */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-3">
            {TIMELINE_TICKS.map((t) => (
              <span
                key={t}
                className={`tick-label absolute whitespace-nowrap ${t === 100 ? "-translate-x-full" : "-translate-x-1/2"} text-[9px] tabular-nums text-ink-faint`}
                style={{ left: `${yearToPos(t) * 100}%` }}
              >
                {t < 0 ? Math.abs(t) : t === 100 ? "100 d.C." : t}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
