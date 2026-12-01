import { Marker, Popup } from 'react-leaflet';
import { useMemo } from 'react';
import { MONUMENTS } from '@/data';
import { useChronoStore } from '@/store/useChronoStore';
import { monumentStatusAt } from '@/lib/geo';
import { formatYear } from '@/lib/timeline';
import { monumentIcon } from './icons';
import { useIsMobile } from '@/lib/useIsMobile';

/** Zoom semántico: los lugares menores aparecen sólo al acercarse. */
const MIN_ZOOM_FOR_LABEL: Record<1 | 2 | 3, number> = { 1: 4, 2: 6, 3: 9 };
const MIN_ZOOM_FOR_ICON: Record<1 | 2 | 3, number> = { 1: 3, 2: 5, 3: 7 };

export function MonumentLayer() {
  const year = useChronoStore((s) => s.currentYear);
  const zoom = useChronoStore((s) => s.mapZoom);
  const labels = useChronoStore((s) => s.activeLayers.labels);
  // En pantallas estrechas los rótulos aparecen un nivel de zoom más tarde para no amontonarse.
  const labelBoost = useIsMobile() ? 1 : 0;

  const visible = useMemo(
    () =>
      MONUMENTS.map((m) => ({ m, status: monumentStatusAt(m, year) })).filter(
        ({ m, status }) => status !== 'future' && zoom >= MIN_ZOOM_FOR_ICON[m.importance],
      ),
    [year, zoom],
  );

  return (
    <>
      {visible.map(({ m, status }) => (
        <Marker
          key={m.id}
          position={[m.lat, m.lng]}
          icon={monumentIcon(m, status, labels && zoom >= MIN_ZOOM_FOR_LABEL[m.importance] + labelBoost)}
          zIndexOffset={m.importance === 1 ? 0 : -200}
        >
          <Popup className="chrono-popup" maxWidth={300}>
            <div className="font-sans text-ink">
              <div className="flex items-center gap-2">
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-white ${
                    status === 'ruins' ? 'bg-terracotta' : 'bg-gold'
                  }`}
                >
                  {status === 'ruins' ? 'En ruinas' : 'En pie'}
                </span>
                <span className="text-[11px] uppercase tracking-wider text-ink-faint">{m.type}</span>
              </div>
              <h3 className="mt-1 font-display text-base font-semibold leading-tight">{m.name}</h3>
              <p className="text-xs italic text-ink-soft">{m.modernName}</p>
              <p className="mt-2 text-xs leading-relaxed">{m.description}</p>
              <dl className="mt-2 grid grid-cols-3 gap-1 text-[11px]">
                <div>
                  <dt className="text-ink-faint">Construcción</dt>
                  <dd className="font-medium">{formatYear(m.builtYear)}</dd>
                </div>
                <div>
                  <dt className="text-ink-faint">Destrucción</dt>
                  <dd className="font-medium">{m.destroyedYear != null ? formatYear(m.destroyedYear) : '—'}</dd>
                </div>
                <div>
                  <dt className="text-ink-faint">Reconstrucción</dt>
                  <dd className="font-medium">{m.rebuiltYear != null ? formatYear(m.rebuiltYear) : '—'}</dd>
                </div>
              </dl>
              {m.destroyedYear != null && (
                <p className="mt-2 border-l-2 border-terracotta/60 pl-2 text-[11px] text-ink-soft">{m.destructionReason}</p>
              )}
              {m.laterHistory?.map((h) => (
                <p key={h.year} className="mt-1 text-[11px] text-ink-soft">
                  <b>{formatYear(h.year)}:</b> {h.note}
                </p>
              ))}
              <p className="mt-2 border-l-2 border-gold/70 pl-2 text-[11px] italic">{m.spiritualStatus}</p>
            </div>
          </Popup>
        </Marker>
      ))}
    </>
  );
}
