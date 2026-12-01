import { useRef, type ReactNode } from 'react';
import { BookOpen, Footprints, MapPin, ScrollText, User, Users, X } from 'lucide-react';
import { ERAS, getCharacterById, ROLE_META } from '@/data';
import { useChronoStore, type DrawerTab } from '@/store/useChronoStore';
import { formatYear } from '@/lib/timeline';
import { isAliveAt } from '@/lib/geo';
import { Portrait } from './Portrait';
import { useIsMobile } from '@/lib/useIsMobile';
import { ContemporariesTab } from './ContemporariesTab';

const TABS: { id: DrawerTab; label: string; short: string; icon: ReactNode }[] = [
  { id: 'profile', label: 'Perfil', short: 'Perfil', icon: <User className="h-3.5 w-3.5" /> },
  { id: 'journey', label: 'Cronología', short: 'Etapas', icon: <Footprints className="h-3.5 w-3.5" /> },
  { id: 'contemporaries', label: 'Contemporáneos', short: 'Coetáneos', icon: <Users className="h-3.5 w-3.5" /> },
  { id: 'scripture', label: 'Escrituras', short: 'Textos', icon: <BookOpen className="h-3.5 w-3.5" /> },
];

function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="rounded-xl bg-white/45 p-3">
      <dt className="text-[10px] font-semibold uppercase tracking-[0.12em] text-gold-dark">{label}</dt>
      <dd className="mt-1 text-[13px] leading-relaxed text-ink">{children}</dd>
    </div>
  );
}

export function CharacterDrawer() {
  const open = useChronoStore((s) => s.drawerOpen);
  const id = useChronoStore((s) => s.selectedCharacterId);
  const tab = useChronoStore((s) => s.drawerTab);
  const setTab = useChronoStore((s) => s.setDrawerTab);
  const setOpen = useChronoStore((s) => s.setDrawerOpen);
  const year = useChronoStore((s) => s.currentYear);
  const activeStep = useChronoStore((s) => s.activeStep);
  const goToStep = useChronoStore((s) => s.goToStep);

  const isMobile = useIsMobile();
  /** En el teléfono, tras saltar a una etapa se minimiza la hoja para ver el mapa. */
  const jumpTo = (i: number) => {
    goToStep(i);
    if (isMobile) setOpen(false);
  };
  const touchStartY = useRef<number | null>(null);
  const c = id ? getCharacterById(id) : undefined;

  if (!c) return null;
  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="glass pointer-events-auto absolute right-3 top-3 z-[1000] flex max-w-[60%] items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium text-ink sm:right-14 sm:max-w-none"
      >
        <ScrollText className="h-4 w-4 shrink-0 text-gold" /> <span className="truncate">Ficha de {c.name}</span>
      </button>
    );
  }

  const era = ERAS.find((e) => e.id === c.era);
  const roleColor = ROLE_META[c.role].color;
  const alive = isAliveAt(c, year);

  return (
    <aside
      className="glass sheet-mobile pointer-events-auto absolute z-[1200] flex flex-col overflow-hidden sm:bottom-3 sm:right-3 sm:top-3 sm:w-[420px] sm:rounded-2xl"
      aria-label={`Ficha de ${c.name}`}
    >
      {/* Asa de la hoja inferior (sólo teléfono): tocar o deslizar hacia abajo para ver el mapa */}
      <button
        type="button"
        onClick={() => setOpen(false)}
        onTouchStart={(e) => (touchStartY.current = e.touches[0].clientY)}
        onTouchEnd={(e) => {
          const start = touchStartY.current;
          touchStartY.current = null;
          if (start != null && e.changedTouches[0].clientY - start > 40) setOpen(false);
        }}
        className="flex w-full shrink-0 justify-center pb-1 pt-2.5 sm:hidden"
        aria-label="Minimizar la ficha y ver el mapa"
      >
        <span className="h-1.5 w-11 rounded-full bg-ink/25" />
      </button>
      <header className="relative px-5 pb-2.5 pt-1 sm:pb-3 sm:pt-4">
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="absolute right-3 top-0 rounded-lg p-2 text-ink-soft hover:bg-ink/5 sm:top-3 sm:p-1.5"
          aria-label="Cerrar ficha"
        >
          <X className="h-4 w-4" />
        </button>
        <div className="flex flex-wrap items-center gap-2 pr-8">
          <span className="rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-white" style={{ backgroundColor: roleColor }}>
            {c.role}
          </span>
          <span className="text-[10px] uppercase tracking-wider" style={{ color: era?.color }}>
            {era?.fullName}
          </span>
        </div>
        <h2 className="mt-1.5 font-display text-xl font-semibold leading-tight text-ink sm:text-2xl">{c.name}</h2>
        <p className="font-serif text-base text-ink-soft [unicode-bidi:isolate]" dir="ltr">
          {c.hebrewOrGreekName}
        </p>
        <p className="mt-1 text-xs text-ink-faint">
          {formatYear(c.birthYear)} – {formatYear(c.deathYear)} · fecha {c.dateCertainty}
          {alive ? <span className="ml-2 text-emerald-700">● vivo en {formatYear(year)}</span> : null}
        </p>
      </header>

      <nav className="grid grid-cols-4 border-b border-gold/20 px-1 sm:flex sm:gap-0.5 sm:overflow-x-auto sm:px-3" role="tablist">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => setTab(t.id)}
            className={`-mb-px flex shrink-0 items-center justify-center gap-1.5 border-b-2 px-1 py-2.5 text-[13px] font-medium transition sm:px-2.5 sm:py-2 sm:text-xs ${
              tab === t.id ? 'border-gold text-ink' : 'border-transparent text-ink-faint hover:text-ink'
            }`}
          >
            <span className="hidden sm:inline">{t.icon}</span>
            <span className="sm:hidden">{t.short}</span>
            <span className="hidden sm:inline">{t.label}</span>
          </button>
        ))}
      </nav>

      <div className="scroll-thin flex-1 overflow-y-auto overscroll-contain px-4 py-4 pb-safe sm:px-5" role="tabpanel">
        {tab === 'profile' && (
          <div className="space-y-4">
            <div className="flex justify-center">
              <Portrait spec={c.portrait} name={c.name} size={isMobile ? 128 : 168} />
            </div>
            <p className="text-center text-[10px] italic text-ink-faint">Retrato ilustrativo basado en la ficha antropológica.</p>
            <Fact label="Significado del nombre">{c.meaningOfName}</Fact>
            <dl className="space-y-2">
              <Fact label="Origen étnico">{c.physicalReconstruction.ethnicity}</Fact>
              <Fact label="Cabello y barba">{c.physicalReconstruction.hairAndBeard}</Fact>
              <Fact label="Vestimenta">{c.physicalReconstruction.typicalClothing}</Fact>
              <Fact label="Estatura y complexión">{c.physicalReconstruction.heightAndBuild}</Fact>
              <Fact label="Notas arqueológicas">{c.physicalReconstruction.historicalNotes}</Fact>
            </dl>
            <div className="rounded-xl border-l-4 border-gold bg-gold/10 p-3">
              <h4 className="text-[10px] font-semibold uppercase tracking-[0.12em] text-gold-dark">Contexto espiritual</h4>
              <p className="mt-1 font-serif text-[15px] leading-relaxed text-ink">{c.spiritualContext}</p>
            </div>
            {c.chronologyNote && (
              <p className="rounded-xl bg-ink/5 p-3 text-[12px] leading-relaxed text-ink-soft">
                <b>Nota cronológica:</b> {c.chronologyNote}
              </p>
            )}
          </div>
        )}

        {tab === 'journey' && (
          <ol className="relative space-y-1 before:absolute before:bottom-4 before:left-[15px] before:top-4 before:w-0.5 before:bg-gold/30">
            {c.waypoints.map((w, i) => {
              const isActive = i === activeStep;
              const isPast = activeStep != null && i < activeStep;
              return (
                <li key={i} className="relative">
                  <button
                    type="button"
                    onClick={() => jumpTo(i)}
                    className={`flex w-full gap-3 rounded-xl p-2 text-left transition ${isActive ? 'bg-gold/20 ring-1 ring-gold/60' : 'hover:bg-white/60'}`}
                  >
                    <span
                      className={`relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 text-xs font-bold ${
                        isActive
                          ? 'border-terracotta bg-terracotta text-white'
                          : isPast
                            ? 'border-gold bg-gold text-white'
                            : 'border-gold/60 bg-sand text-gold-dark'
                      }`}
                    >
                      {i + 1}
                    </span>
                    <span className="min-w-0">
                      <span className="block text-[11px] tabular-nums text-ink-faint">{formatYear(w.year)}</span>
                      <span className="block text-sm font-semibold leading-snug text-ink">{w.eventTitle}</span>
                      <span className="mt-0.5 flex items-center gap-1 text-[11px] text-ink-soft">
                        <MapPin className="h-3 w-3 shrink-0" />
                        {w.locationName}
                        {w.locationCertainty && w.locationCertainty !== 'segura' && (
                          <span className="rounded bg-ink/10 px-1 text-[9px] uppercase">{w.locationCertainty}</span>
                        )}
                      </span>
                      {isActive && <span className="mt-1 block text-[12px] leading-relaxed text-ink-soft">{w.description}</span>}
                      <span className="mt-0.5 block font-serif text-[12px] italic text-gold-dark">{w.scriptureRef}</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        )}

        {tab === 'contemporaries' && <ContemporariesTab key={c.id} c={c} />}

        {tab === 'scripture' && (
          <div className="space-y-3">
            {c.waypoints.map((w, i) => (
              <article key={i} className="rounded-xl bg-white/50 p-3">
                <header className="flex items-baseline justify-between gap-2">
                  <h4 className="font-serif text-sm font-semibold text-gold-dark">{w.scriptureRef}</h4>
                  <button type="button" onClick={() => jumpTo(i)} className="shrink-0 text-[10px] uppercase tracking-wider text-ink-faint hover:text-terracotta">
                    Etapa {i + 1} →
                  </button>
                </header>
                <blockquote className="mt-1 font-serif text-[15px] leading-relaxed text-ink">“{w.scriptureText}”</blockquote>
              </article>
            ))}
            {c.relatedScriptures && c.relatedScriptures.length > 0 && (
              <>
                <h3 className="pt-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-faint">Pasajes relacionados</h3>
                {c.relatedScriptures.map((s) => (
                  <article key={s.ref} className="rounded-xl border border-gold/30 bg-gold/5 p-3">
                    <h4 className="font-serif text-sm font-semibold text-gold-dark">{s.ref}</h4>
                    <blockquote className="mt-1 font-serif text-[15px] leading-relaxed text-ink">“{s.text}”</blockquote>
                    {s.note && <p className="mt-1 text-[11px] text-ink-faint">{s.note}</p>}
                  </article>
                ))}
              </>
            )}
            <p className="pt-1 text-[10px] text-ink-faint">Reina-Valera 1909 (dominio público), ortografía modernizada.</p>
          </div>
        )}
      </div>
    </aside>
  );
}
