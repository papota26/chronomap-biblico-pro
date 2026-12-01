import { Marker, Tooltip } from 'react-leaflet';
import MarkerClusterGroup from 'react-leaflet-cluster';
import type L from 'leaflet';
import { useMemo } from 'react';
import { useChronoStore } from '@/store/useChronoStore';
import { filterCharacters } from '@/lib/search';
import { isAliveAt, positionAt } from '@/lib/geo';
import { formatYear } from '@/lib/timeline';
import { characterIcon, clusterIcon } from './icons';

const createClusterIcon = (cluster: L.MarkerCluster) => clusterIcon(cluster.getChildCount());

/**
 * Modo "Todos los activos hoy": muestra a todos los personajes vivos en el año seleccionado,
 * agrupados con clustering y desplegados radialmente (spiderfy) al acercar.
 */
export function CharacterMarkers() {
  const year = useChronoStore((s) => s.currentYear);
  const showAll = useChronoStore((s) => s.showAllActive);
  const era = useChronoStore((s) => s.activeEra);
  const role = useChronoStore((s) => s.roleFilter);
  const selectedId = useChronoStore((s) => s.selectedCharacterId);
  const selectCharacter = useChronoStore((s) => s.selectCharacter);

  const visible = useMemo(
    () =>
      showAll
        ? filterCharacters(era, role)
            .filter((c) => c.id !== selectedId && isAliveAt(c, year))
            .map((c) => ({ c, pos: positionAt(c, year) }))
        : [],
    [showAll, era, role, selectedId, year],
  );

  return (
    <MarkerClusterGroup
      chunkedLoading
      showCoverageOnHover={false}
      spiderfyOnMaxZoom
      spiderfyDistanceMultiplier={1.6}
      maxClusterRadius={48}
      iconCreateFunction={createClusterIcon}
    >
      {visible.map(({ c, pos }) => (
        <Marker
          key={c.id}
          position={pos}
          icon={characterIcon(c)}
          eventHandlers={{ click: () => selectCharacter(c.id) }}
          zIndexOffset={500}
        >
          <Tooltip direction="top" offset={[0, -16]} className="chrono-tooltip">
            <b>{c.name}</b> · {c.role}
            <br />
            {formatYear(c.birthYear)} – {formatYear(c.deathYear)}
          </Tooltip>
        </Marker>
      ))}
    </MarkerClusterGroup>
  );
}
