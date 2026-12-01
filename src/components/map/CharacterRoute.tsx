import { Marker, Polyline, Tooltip } from 'react-leaflet';
import { useMemo } from 'react';
import { getCharacterById } from '@/data';
import { useChronoStore } from '@/store/useChronoStore';
import { coordKey, isAliveAt, positionAt, stepIndexAtYear, traveledPath, type LatLng } from '@/lib/geo';
import { formatYear } from '@/lib/timeline';
import { GOLD, pulseIcon, stepIcon } from './icons';

interface NodeGroup {
  key: string;
  pos: LatLng;
  indices: number[];
}

/** Ruta vectorial animada del personaje seleccionado + nodos numerados + marcador pulsante. */
export function CharacterRoute() {
  const selectedId = useChronoStore((s) => s.selectedCharacterId);
  const year = useChronoStore((s) => s.currentYear);
  const activeStep = useChronoStore((s) => s.activeStep);
  const showRoutes = useChronoStore((s) => s.activeLayers.routes);
  const goToStep = useChronoStore((s) => s.goToStep);
  const c = selectedId ? getCharacterById(selectedId) : undefined;

  // Agrupa etapas en la misma coordenada (ej. Mamre 7·10·11) para evitar nodos superpuestos.
  const groups = useMemo<NodeGroup[]>(() => {
    if (!c) return [];
    const map = new Map<string, NodeGroup>();
    c.waypoints.forEach((w, i) => {
      const key = coordKey(w.lat, w.lng);
      const g = map.get(key) ?? { key, pos: [w.lat, w.lng] as LatLng, indices: [] };
      g.indices.push(i);
      map.set(key, g);
    });
    return [...map.values()];
  }, [c]);

  if (!c) return null;

  const fullPath: LatLng[] = c.waypoints.map((w) => [w.lat, w.lng]);
  const step = activeStep ?? stepIndexAtYear(c, year);
  const traveled = traveledPath(c, year, activeStep);
  const current = positionAt(c, year, activeStep);
  const alive = isAliveAt(c, year);

  return (
    <>
      {showRoutes && (
        <>
          <Polyline positions={fullPath} pathOptions={{ color: '#7A6A4F', weight: 2, opacity: 0.45, dashArray: '3 7' }} />
          {traveled.length > 1 && (
            <>
              <Polyline positions={traveled} pathOptions={{ color: '#F4EFE6', weight: 8, opacity: 0.85, lineCap: 'round' }} />
              <Polyline
                positions={traveled}
                pathOptions={{ color: GOLD, weight: 3.5, opacity: 1, dashArray: '10 8', lineCap: 'round', className: 'route-flow' }}
              />
            </>
          )}
          {groups.map((g) => {
            const state = g.indices.includes(step) ? 'active' : g.indices[0] < step ? 'past' : 'future';
            return (
              <Marker
                key={g.key}
                position={g.pos}
                icon={stepIcon(
                  g.indices.map((i) => i + 1),
                  state,
                )}
                zIndexOffset={800}
                eventHandlers={{
                  click: () => {
                    // Al pulsar un nodo agrupado se avanza cíclicamente entre sus etapas.
                    const next = g.indices.find((i) => i > step) ?? g.indices[0];
                    goToStep(next);
                  },
                }}
              >
                <Tooltip direction="top" offset={[0, -12]} className="chrono-tooltip">
                  {g.indices.map((i) => (
                    <div key={i}>
                      <b>{i + 1}.</b> {c.waypoints[i].eventTitle} <span className="opacity-60">({formatYear(c.waypoints[i].year)})</span>
                    </div>
                  ))}
                </Tooltip>
              </Marker>
            );
          })}
        </>
      )}
      <Marker position={current} icon={pulseIcon(c, alive)} zIndexOffset={1000} interactive={false} />
    </>
  );
}
