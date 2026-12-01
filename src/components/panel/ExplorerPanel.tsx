import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  ArrowDownAZ,
  BookOpen,
  ChevronDown,
  ChevronsLeft,
  Clock3,
  Compass,
  Layers,
  Map as MapIcon,
  MapPin,
  Search,
  Users,
  X,
} from 'lucide-react';
import type { Character, CharacterRole, EraId } from '@/types/bible';
import { ALL_CHARACTERS, ERAS, ROLE_META } from '@/data';
import { useChronoStore, type LayerKey } from '@/store/useChronoStore';
import { filterCharacters, initials, searchAll } from '@/lib/search';
import { isAliveAt } from '@/lib/geo';
import { formatSpan, formatYear } from '@/lib/timeline';

export const SEARCH_INPUT_ID = 'explorer-search';

/** Abre el panel y pone el foco en el buscador (usado por la lupa y por Ctrl+K). */
export function focusSearch() {
  const focus = () => {
    const el = document.getElementById(SEARCH_INPUT_ID) as HTMLInputElement | null;
    el?.focus();
    el?.select();
    return !!el;
  };
  const s = useChronoStore.getState();
  if (s.leftPanelOpen && focus()) return;
  if (!s.leftPanelOpen) s.toggleLeftPanel();
  // El panel se monta en el siguiente fotograma.
  requestAnimationFrame(() => requestAnimationFrame(focus));
}

const LAYER_LABELS: Record<LayerKey, string> = {
  routes: 'Rutas y etapas',
  monuments: 'Ciudades y monumentos',
  labels: 'Rótulos de lugares',
  regions: 'Regiones antiguas',
};

type PanelTab = 'characters' | 'map';
type SortMode = 'chrono' | 'az';

const ROLES_PRESENT = [...new Set(ALL_CHARACTERS.map((c) => c.role))].sort((a, b) => a.localeCompare(b, 'es')) as CharacterRole[];

/* ───────────────────────────── Piezas pequeñas */

function CharacterRow({ c, selected, alive, onSelect }: { c: Character; selected: boolean; alive: boolean; onSelect: () => void }) {
  return (
    <li>
      <button
        type="button"
        onClick={onSelect}
        aria-current={selected ? 'true' : undefined}
        className={`group flex w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-left transition ${
          selected ? 'bg-gold/20 ring-1 ring-gold/50' : 'hover:bg-white/70'
        }`}
      >
        <span
          className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 border-sand text-[11px] font-semibold text-white shadow-sm"
          style={{ backgroundColor: ROLE_META[c.role].color }}
        >
          {initials(c.name)}
          {alive && <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full border border-sand bg-emerald-500" title="Vivo en el año actual" />}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[13px] font-medium leading-tight text-ink">{c.name}</span>
          <span className="block truncate text-[11px] leading-tight text-ink-faint">
            {c.role} · {formatSpan(c.birthYear, c.deathYear)}
          </span>
        </span>
      </button>
    </li>
  );
}

function Select<T extends string>({ label, value, onChange, options }: { label: string; value: T; onChange: (v: T) => void; options: { value: T; label: string }[] }) {
  return (
    <label className="relative min-w-0 flex-1">
      <span className="sr-only">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value as T)}
        className="w-full cursor-pointer appearance-none truncate rounded-lg border border-ink/10 bg-white/55 py-1.5 pl-2.5 pr-7 text-xs text-ink focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/30"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-faint" />
    </label>
  );
}

function ResultGroup({ title, icon, children }: { title: string; icon: ReactNode; children: ReactNode }) {
  return (
    <section className="pt-3">
      <h3 className="mb-1 flex items-center gap-1.5 px-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-faint">
        {icon}
        {title}
      </h3>
      <ul className="space-y-0.5">{children}</ul>
    </section>
  );
}

/* ───────────────────────────── Panel */

export function ExplorerPanel() {
  const open = useChronoStore((s) => s.leftPanelOpen);
  const toggle = useChronoStore((s) => s.toggleLeftPanel);
  const query = useChronoStore((s) => s.searchQuery);
  const setSearch = useChronoStore((s) => s.setSearch);
  const era = useChronoStore((s) => s.activeEra);
  const setEra = useChronoStore((s) => s.setEra);
  const role = useChronoStore((s) => s.roleFilter);
  const setRole = useChronoStore((s) => s.setRole);
  const showAll = useChronoStore((s) => s.showAllActive);
  const toggleAll = useChronoStore((s) => s.toggleAllActive);
  const year = useChronoStore((s) => s.currentYear);
  const setYear = useChronoStore((s) => s.setYear);
  const selectedId = useChronoStore((s) => s.selectedCharacterId);
  const selectCharacter = useChronoStore((s) => s.selectCharacter);
  const goToStep = useChronoStore((s) => s.goToStep);
  const setDrawerTab = useChronoStore((s) => s.setDrawerTab);
  const layers = useChronoStore((s) => s.activeLayers);
  const toggleLayer = useChronoStore((s) => s.toggleLayer);
  const flyTo = useChronoStore((s) => s.flyTo);

  const [tab, setTab] = useState<PanelTab>('characters');
  const [sort, setSort] = useState<SortMode>('chrono');
  const [collapsed, setCollapsed] = useState<Set<EraId>>(new Set());
  const listRef = useRef<HTMLDivElement>(null);

  const searching = query.trim().length > 0;
  const results = useMemo(() => searchAll(query, era, role), [query, era, role]);
  const aliveCount = useMemo(() => filterCharacters(era, role).filter((c) => isAliveAt(c, year)).length, [era, role, year]);

  // Lista agrupada por era (orden cronológico) o plana (A–Z).
  const groups = useMemo(() => {
    const chars = [...results.characters];
    if (sort === 'az') return [{ era: null, items: chars.sort((a, b) => a.name.localeCompare(b.name, 'es')) }];
    return ERAS.map((e) => ({ era: e, items: chars.filter((c) => c.era === e.id).sort((a, b) => a.birthYear - b.birthYear) })).filter(
      (g) => g.items.length > 0,
    );
  }, [results.characters, sort]);

  // Al abrir el panel con un personaje seleccionado, lo hacemos visible en la lista.
  useEffect(() => {
    if (!open || !selectedId || tab !== 'characters') return;
    const el = listRef.current?.querySelector('[aria-current="true"]');
    el?.scrollIntoView({ block: 'nearest' });
  }, [open, selectedId, tab]);

  const toggleGroup = (id: EraId) =>
    setCollapsed((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const filtersActive = era !== 'all' || role !== 'all';

  /* ── Barra lateral mínima cuando el panel está cerrado */
  if (!open) {
    return (
      <nav className="glass pointer-events-auto absolute left-3 top-3 z-[1000] flex flex-col items-center gap-1 rounded-2xl p-1.5" aria-label="Explorador (contraído)">
        <button type="button" onClick={toggle} className="rounded-xl p-2.5 text-gold hover:bg-white/70" aria-label="Abrir explorador" title="Abrir explorador">
          <Compass className="h-5 w-5" />
        </button>
        <span className="my-0.5 h-px w-6 bg-gold/30" />
        <button type="button" onClick={focusSearch} className="rounded-xl p-2.5 text-ink-soft hover:bg-white/70 hover:text-ink" aria-label="Buscar (Ctrl+K)" title="Buscar (Ctrl+K)">
          <Search className="h-5 w-5" />
        </button>
        <button
          type="button"
          onClick={() => {
            setTab('characters');
            toggle();
          }}
          className="rounded-xl p-2.5 text-ink-soft hover:bg-white/70 hover:text-ink"
          aria-label="Lista de personajes"
          title="Personajes"
        >
          <Users className="h-5 w-5" />
        </button>
        <button
          type="button"
          onClick={() => {
            setTab('map');
            toggle();
          }}
          className="rounded-xl p-2.5 text-ink-soft hover:bg-white/70 hover:text-ink"
          aria-label="Opciones del mapa"
          title="Mapa y capas"
        >
          <Layers className="h-5 w-5" />
        </button>
      </nav>
    );
  }

  return (
    <aside
      className="glass pointer-events-auto absolute bottom-3 left-3 top-3 z-[1100] flex w-[calc(100%-24px)] flex-col overflow-hidden rounded-2xl sm:w-[330px] md:z-[1000]"
      aria-label="Explorador de personajes"
    >
      {/* Cabecera */}
      <header className="flex items-center justify-between px-4 pb-2 pt-3.5">
        <div className="flex items-center gap-2">
          <Compass className="h-5 w-5 text-gold" />
          <h1 className="font-display text-lg font-semibold leading-none tracking-wide text-ink">
            ChronoMap <span className="text-gold">Bíblico</span>
          </h1>
        </div>
        <button type="button" onClick={toggle} className="rounded-lg p-1.5 text-ink-soft hover:bg-ink/5" aria-label="Contraer panel" title="Contraer panel">
          <ChevronsLeft className="h-4 w-4" />
        </button>
      </header>

      {/* Buscador con lupa */}
      <div className="px-4 pb-3">
        <label className="relative block">
          <span className="sr-only">Buscar personaje, lugar, libro o evento</span>
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gold-dark" />
          <input
            id={SEARCH_INPUT_ID}
            type="search"
            value={query}
            onChange={(e) => {
              setSearch(e.target.value);
              if (tab !== 'characters') setTab('characters');
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && results.characters[0]) selectCharacter(results.characters[0].id);
              if (e.key === 'Escape') setSearch('');
            }}
            placeholder="Buscar personaje, lugar, libro…"
            autoComplete="off"
            className="w-full rounded-xl border border-ink/10 bg-white/70 py-2.5 pl-9 pr-14 text-sm text-ink shadow-inner placeholder:text-ink-faint focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/30 [&::-webkit-search-cancel-button]:hidden"
          />
          {query ? (
            <button
              type="button"
              onClick={() => setSearch('')}
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1 text-ink-faint hover:bg-ink/5 hover:text-ink"
              aria-label="Limpiar búsqueda"
            >
              <X className="h-4 w-4" />
            </button>
          ) : (
            <kbd className="pointer-events-none absolute right-2.5 top-1/2 hidden -translate-y-1/2 rounded border border-ink/15 bg-white/70 px-1.5 py-0.5 font-sans text-[10px] text-ink-faint sm:block">
              Ctrl K
            </kbd>
          )}
        </label>
      </div>

      {/* Pestañas */}
      <div className="mx-4 mb-2 grid grid-cols-2 gap-1 rounded-xl bg-ink/5 p-1" role="tablist">
        {(
          [
            ['characters', 'Personajes', <Users key="u" className="h-3.5 w-3.5" />, results.characters.length],
            ['map', 'Mapa', <MapIcon key="m" className="h-3.5 w-3.5" />, null],
          ] as const
        ).map(([id, label, icon, count]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            onClick={() => setTab(id)}
            className={`flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-medium transition ${
              tab === id ? 'bg-sand text-ink shadow-sm' : 'text-ink-soft hover:text-ink'
            }`}
          >
            {icon}
            {label}
            {count != null && <span className="rounded-full bg-ink/10 px-1.5 text-[10px] tabular-nums">{count}</span>}
          </button>
        ))}
      </div>

      {tab === 'characters' ? (
        <>
          {/* Filtros compactos */}
          <div className="flex items-center gap-1.5 px-4 pb-2">
            <Select
              label="Era"
              value={era}
              onChange={setEra}
              options={[{ value: 'all', label: 'Todas las eras' }, ...ERAS.map((e) => ({ value: e.id, label: e.name }))]}
            />
            <Select
              label="Rol"
              value={role}
              onChange={setRole}
              options={[{ value: 'all', label: 'Todos los roles' }, ...ROLES_PRESENT.map((r) => ({ value: r, label: ROLE_META[r].plural }))]}
            />
            <button
              type="button"
              onClick={() => setSort(sort === 'chrono' ? 'az' : 'chrono')}
              className="shrink-0 rounded-lg border border-ink/10 bg-white/55 p-1.5 text-ink-soft hover:text-ink"
              aria-label={sort === 'chrono' ? 'Ordenar alfabéticamente' : 'Ordenar cronológicamente'}
              title={sort === 'chrono' ? 'Orden: cronológico (cambiar a A–Z)' : 'Orden: A–Z (cambiar a cronológico)'}
            >
              {sort === 'chrono' ? <Clock3 className="h-4 w-4" /> : <ArrowDownAZ className="h-4 w-4" />}
            </button>
          </div>
          {(searching || filtersActive) && (
            <div className="flex items-center justify-between px-4 pb-1.5 text-[11px] text-ink-faint">
              <span>
                {results.characters.length} {results.characters.length === 1 ? 'personaje' : 'personajes'}
                {searching && ` para «${query.trim()}»`}
              </span>
              {filtersActive && (
                <button
                  type="button"
                  onClick={() => {
                    setEra('all');
                    setRole('all');
                  }}
                  className="text-gold-dark hover:underline"
                >
                  Quitar filtros
                </button>
              )}
            </div>
          )}

          {/* Lista */}
          <div ref={listRef} className="scroll-thin flex-1 overflow-y-auto border-t border-gold/15 px-2 pb-3">
            {results.characters.length === 0 && (
              <p className="px-3 py-6 text-center text-xs italic text-ink-faint">
                Ningún personaje coincide{searching ? ` con «${query.trim()}»` : ''}.
              </p>
            )}

            {groups.map((g) => {
              const isCollapsed = !!g.era && !searching && collapsed.has(g.era.id);
              return (
                <section key={g.era?.id ?? 'az'}>
                  {g.era && (
                    <button
                      type="button"
                      onClick={() => toggleGroup(g.era!.id)}
                      aria-expanded={!isCollapsed}
                      className="sticky top-0 z-10 -mx-2 flex w-[calc(100%+16px)] items-center gap-2 border-b border-gold/10 bg-sand/95 px-4 py-2 text-left backdrop-blur"
                    >
                      <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: g.era.color }} />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[11px] font-semibold uppercase tracking-[0.12em] text-ink">{g.era.name}</span>
                        <span className="block text-[10px] text-ink-faint">{formatSpan(g.era.startYear, g.era.endYear)}</span>
                      </span>
                      <span className="rounded-full bg-ink/10 px-1.5 text-[10px] tabular-nums text-ink-soft">{g.items.length}</span>
                      <ChevronDown className={`h-3.5 w-3.5 text-ink-faint transition ${isCollapsed ? '-rotate-90' : ''}`} />
                    </button>
                  )}
                  {!isCollapsed && (
                    <ul className="space-y-0.5 pt-1">
                      {g.items.map((c) => (
                        <CharacterRow key={c.id} c={c} selected={selectedId === c.id} alive={isAliveAt(c, year)} onSelect={() => selectCharacter(c.id)} />
                      ))}
                    </ul>
                  )}
                </section>
              );
            })}

            {/* Otros resultados de la búsqueda */}
            {searching && results.places.length > 0 && (
              <ResultGroup title={`Lugares (${results.places.length})`} icon={<MapPin className="h-3 w-3" />}>
                {results.places.map((m) => (
                  <li key={m.id}>
                    <button
                      type="button"
                      onClick={() => {
                        if (year < m.builtYear) setYear(m.builtYear);
                        flyTo(m.lat, m.lng, 11);
                      }}
                      className="w-full rounded-lg px-2 py-1.5 text-left hover:bg-white/70"
                    >
                      <span className="block text-[13px] text-ink">{m.name}</span>
                      <span className="block text-[11px] text-ink-faint">
                        {m.type} · {m.modernName}
                      </span>
                    </button>
                  </li>
                ))}
              </ResultGroup>
            )}
            {searching && results.events.length > 0 && (
              <ResultGroup title={`Eventos (${results.events.length})`} icon={<Compass className="h-3 w-3" />}>
                {results.events.map((h) => (
                  <li key={`${h.character.id}-${h.index}`}>
                    <button
                      type="button"
                      onClick={() => {
                        selectCharacter(h.character.id);
                        goToStep(h.index);
                      }}
                      className="w-full rounded-lg px-2 py-1.5 text-left hover:bg-white/70"
                    >
                      <span className="block text-[13px] text-ink">{h.waypoint.eventTitle}</span>
                      <span className="block truncate text-[11px] text-ink-faint">
                        {h.character.name} · {formatYear(h.waypoint.year)}
                      </span>
                    </button>
                  </li>
                ))}
              </ResultGroup>
            )}
            {searching && results.scriptures.length > 0 && (
              <ResultGroup title={`Pasajes (${results.scriptures.length})`} icon={<BookOpen className="h-3 w-3" />}>
                {results.scriptures.map((h, i) => (
                  <li key={`${h.character.id}-${h.ref}-${i}`}>
                    <button
                      type="button"
                      onClick={() => {
                        selectCharacter(h.character.id);
                        if (h.index != null) goToStep(h.index);
                        else setDrawerTab('scripture');
                      }}
                      className="w-full rounded-lg px-2 py-1.5 text-left hover:bg-white/70"
                    >
                      <span className="block font-serif text-[14px] italic text-ink">{h.ref}</span>
                      <span className="block text-[11px] text-ink-faint">{h.character.name}</span>
                    </button>
                  </li>
                ))}
              </ResultGroup>
            )}
          </div>
        </>
      ) : (
        /* Pestaña Mapa */
        <div className="scroll-thin flex-1 space-y-4 overflow-y-auto border-t border-gold/15 px-4 py-4">
          <button
            type="button"
            role="switch"
            aria-checked={showAll}
            onClick={toggleAll}
            className="flex w-full items-center justify-between gap-3 rounded-xl bg-white/50 px-3 py-2.5 text-left hover:bg-white/80"
          >
            <span>
              <span className="block text-sm font-medium text-ink">Todos los activos hoy</span>
              <span className="block text-[11px] text-ink-faint">
                {aliveCount} {aliveCount === 1 ? 'personaje vivo' : 'personajes vivos'} en {formatYear(year)}
              </span>
            </span>
            <span className={`relative h-6 w-11 shrink-0 rounded-full transition ${showAll ? 'bg-gold' : 'bg-ink/20'}`}>
              <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${showAll ? 'left-[22px]' : 'left-0.5'}`} />
            </span>
          </button>

          <section>
            <h3 className="mb-1.5 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-faint">
              <Layers className="h-3 w-3" /> Capas
            </h3>
            <div className="space-y-0.5">
              {(Object.keys(LAYER_LABELS) as LayerKey[]).map((k) => (
                <label key={k} className="flex cursor-pointer items-center gap-2.5 rounded-lg px-1.5 py-1.5 text-sm text-ink-soft hover:bg-white/50">
                  <input type="checkbox" checked={layers[k]} onChange={() => toggleLayer(k)} className="h-4 w-4 accent-[#C59B27]" />
                  {LAYER_LABELS[k]}
                </label>
              ))}
            </div>
          </section>

          <section>
            <h3 className="mb-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-faint">Leyenda</h3>
            <ul className="space-y-1.5 text-[12px] text-ink-soft">
              <li className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-sm bg-gold" /> Ciudad o monumento en pie
              </li>
              <li className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-sm bg-terracotta" /> En ruinas
              </li>
              <li className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-full border-2 border-gold bg-sand" /> Etapa del recorrido
              </li>
              <li className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" /> Vivo en el año actual
              </li>
            </ul>
          </section>

          <section>
            <h3 className="mb-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-faint">Atajos de teclado</h3>
            <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-[12px] text-ink-soft">
              <dt><kbd className="rounded border border-ink/15 bg-white/70 px-1 text-[10px]">Ctrl K</kbd></dt>
              <dd>Buscar</dd>
              <dt><kbd className="rounded border border-ink/15 bg-white/70 px-1 text-[10px]">Espacio</kbd></dt>
              <dd>Reproducir / pausar</dd>
              <dt><kbd className="rounded border border-ink/15 bg-white/70 px-1 text-[10px]">← →</kbd></dt>
              <dd>Etapa anterior / siguiente</dd>
              <dt><kbd className="rounded border border-ink/15 bg-white/70 px-1 text-[10px]">Esc</kbd></dt>
              <dd>Cerrar ficha</dd>
            </dl>
          </section>

          <p className="text-[10px] leading-relaxed text-ink-faint">
            Textos: Reina-Valera 1909 (dominio público). Cronología temprana (Éxodo 1446 a.C.); las fechas anteriores a Abraham son tradicionales.
          </p>
        </div>
      )}
    </aside>
  );
}
