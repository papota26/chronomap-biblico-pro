import { MapContainer, TileLayer, ZoomControl, ScaleControl, useMap, useMapEvents } from 'react-leaflet';
import { useEffect } from 'react';
import { useChronoStore } from '@/store/useChronoStore';
import { MonumentLayer } from './MonumentLayer';
import { CharacterMarkers } from './CharacterMarkers';
import { CharacterRoute } from './CharacterRoute';
import { RegionLabels } from './RegionLabels';
import { BaseMap } from './BaseMap';

/**
 * Por defecto se usa sólo el mapa vectorial integrado (sin servicios externos ni claves de API).
 * Las teselas de CARTO/Esri son opcionales: se activan compilando con VITE_USE_TILES=1.
 */
const USE_TILES = import.meta.env.VITE_USE_TILES === '1';

/** Sincroniza bounds/zoom del mapa con el store global. */
function MapEvents() {
  const setMapView = useChronoStore((s) => s.setMapView);
  const map = useMapEvents({
    moveend: () => {
      const b = map.getBounds();
      setMapView(
        [
          [b.getSouth(), b.getWest()],
          [b.getNorth(), b.getEast()],
        ],
        map.getZoom(),
      );
    },
  });
  return null;
}

/** Ejecuta los flyTo solicitados desde cualquier parte de la UI. */
function MapController() {
  const map = useMap();
  const flyTarget = useChronoStore((s) => s.flyTarget);
  useEffect(() => {
    if (!flyTarget) return;
    map.flyTo([flyTarget.lat, flyTarget.lng], flyTarget.zoom, { duration: 1.4, easeLinearity: 0.2 });
  }, [flyTarget, map]);
  return null;
}

export function MapView() {
  const layers = useChronoStore((s) => s.activeLayers);
  return (
    <MapContainer
      center={[32.2, 39.5]}
      zoom={5}
      minZoom={3}
      maxZoom={14}
      zoomControl={false}
      maxBounds={[
        [0, -20],
        [58, 80],
      ]}
      maxBoundsViscosity={0.8}
      worldCopyJump={false}
      className="absolute inset-0 z-0 h-full w-full"
      attributionControl
    >
      <BaseMap />
      {/* Base limpia sin etiquetas modernas, virada a tonos de pergamino por filtro CSS */}
      {USE_TILES && (
        <>
      <TileLayer
        className="tiles-base"
        url="https://{s}.basemaps.cartocdn.com/light_nolabels/{z}/{x}/{y}{r}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a> &copy; <a href="https://carto.com/">CARTO</a>'
        subdomains="abcd"
        maxZoom={19}
      />
      {/* Relieve sombreado en multiplicación; sólo a escala regional, donde tiene buena resolución */}
      <TileLayer
        className="tiles-relief"
        url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Shaded_Relief/MapServer/tile/{z}/{y}/{x}"
        attribution="Relieve &copy; Esri"
        maxNativeZoom={9}
        maxZoom={9}
        opacity={0.45}
      />
        </>
      )}
      <ZoomControl position="topright" />
      <ScaleControl position="topright" imperial={false} />
      <MapEvents />
      <MapController />
      {layers.regions && <RegionLabels />}
      {layers.monuments && <MonumentLayer />}
      <CharacterMarkers />
      <CharacterRoute />
    </MapContainer>
  );
}
