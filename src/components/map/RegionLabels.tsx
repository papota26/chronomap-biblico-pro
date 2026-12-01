import { Marker } from 'react-leaflet';
import { REGION_LABELS } from '@/data';
import { useChronoStore } from '@/store/useChronoStore';
import { regionIcon } from './icons';

/** Rótulos de regiones antiguas, sensibles al año y al zoom (desaparecen al acercar). */
export function RegionLabels() {
  const year = useChronoStore((s) => s.currentYear);
  const zoom = useChronoStore((s) => s.mapZoom);
  if (zoom > 8) return null;
  return (
    <>
      {REGION_LABELS.filter(
        (r) => year >= r.fromYear && year <= r.toYear && (r.size !== 'sm' || zoom >= 6) && (r.size !== 'lg' || zoom <= 7),
      ).map((r) => (
        <Marker key={r.id} position={[r.lat, r.lng]} icon={regionIcon(r.name, r.size, r.water)} interactive={false} zIndexOffset={-1000} />
      ))}
    </>
  );
}
