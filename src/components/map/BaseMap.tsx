import { useMemo } from 'react';
import { GeoJSON, Pane, Polygon, Polyline } from 'react-leaflet';
import { feature } from 'topojson-client';
import type { Topology, GeometryCollection } from 'topojson-specification';
import land50m from 'world-atlas/land-50m.json';
import type { LatLng } from '@/lib/geo';

/**
 * Mapa base vectorial integrado (sin red): costas de Natural Earth 1:50m más los ríos
 * y lagos clave de la narrativa bíblica. Va por debajo de las teselas: si éstas cargan,
 * lo cubren; si no (sin conexión o entornos que bloquean imágenes externas), queda visible.
 */
const RIVERS: { name: string; path: LatLng[] }[] = [
  {
    name: 'Nilo',
    path: [[24.09, 32.9], [25.69, 32.64], [26.16, 32.72], [27.18, 31.18], [28.1, 30.75], [29.07, 31.1], [30.04, 31.23], [30.6, 31.0], [31.4, 30.42]],
  },
  { name: 'Nilo (Damieta)', path: [[30.04, 31.23], [30.6, 31.3], [31.42, 31.81]] },
  {
    name: 'Éufrates',
    path: [[38.8, 38.75], [37.9, 38.4], [37.03, 37.98], [36.82, 38.01], [35.95, 39.01], [35.33, 40.14], [34.45, 40.92], [34.13, 42.38], [33.42, 43.3], [33.35, 43.78], [32.54, 44.42], [31.31, 45.28], [31.05, 46.26], [31.0, 47.43], [30.5, 47.8], [29.95, 48.5]],
  },
  {
    name: 'Tigris',
    path: [[38.3, 39.6], [37.91, 40.24], [37.33, 42.19], [36.34, 43.13], [35.5, 43.3], [34.6, 43.68], [34.2, 43.87], [33.31, 44.36], [32.5, 45.82], [31.84, 47.15], [31.0, 47.43]],
  },
  { name: 'Jordán', path: [[33.25, 35.65], [32.88, 35.6], [32.7, 35.58], [32.3, 35.56], [32.0, 35.52], [31.78, 35.55]] },
  { name: 'Balikh', path: [[36.95, 39.05], [36.3, 39.0], [35.95, 39.01]] },
];

const LAKES: { name: string; path: LatLng[] }[] = [
  {
    name: 'Mar Salado',
    path: [[31.78, 35.47], [31.76, 35.58], [31.5, 35.6], [31.2, 35.52], [31.05, 35.45], [30.98, 35.4], [31.12, 35.38], [31.4, 35.4], [31.7, 35.44]],
  },
  { name: 'Mar de Cineret', path: [[32.89, 35.55], [32.87, 35.65], [32.75, 35.65], [32.7, 35.58], [32.8, 35.52]] },
  { name: 'Lago Van', path: [[38.95, 42.9], [38.85, 43.4], [38.45, 43.3], [38.35, 42.95], [38.6, 42.55]] },
];

const WATER = '#D8E2E8';

export function BaseMap() {
  const land = useMemo(() => {
    const topo = land50m as unknown as Topology<{ land: GeometryCollection }>;
    return feature(topo, topo.objects.land);
  }, []);

  return (
    <Pane name="basemap" style={{ zIndex: 150 }}>
      <GeoJSON
        data={land}
        attribution="Costas: Natural Earth"
        interactive={false}
        style={{ fillColor: '#EFE7D8', fillOpacity: 1, color: '#B7A57F', weight: 1.2, opacity: 0.9 }}
      />
      {LAKES.map((l) => (
        <Polygon key={l.name} positions={l.path} interactive={false} pathOptions={{ fillColor: WATER, fillOpacity: 1, color: '#9DB1BE', weight: 1 }} />
      ))}
      {RIVERS.map((r) => (
        <Polyline key={r.name} positions={r.path} interactive={false} pathOptions={{ color: '#9DB1BE', weight: 2, opacity: 0.9, lineCap: 'round', lineJoin: 'round'}} />
      ))}
    </Pane>
  );
}
