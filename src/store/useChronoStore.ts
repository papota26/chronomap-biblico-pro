import { create } from 'zustand';
import type { CharacterRole, EraId, Year } from '@/types/bible';
import { getCharacterById } from '@/data';
import { clampYear } from '@/lib/timeline';
import { positionAt, stepIndexAtYear } from '@/lib/geo';
import { isCompactNow, isMobileNow } from '@/lib/useIsMobile';

/** Velocidades de reproducción: ¼×, ½×, 1×, 2× y 4×. */
export const PLAY_SPEEDS = [0.25, 0.5, 1, 2, 4] as const;
export type PlaySpeed = (typeof PLAY_SPEEDS)[number];

export type LayerKey = 'routes' | 'monuments' | 'labels' | 'regions';
export type DrawerTab = 'profile' | 'journey' | 'contemporaries' | 'scripture';
export type MapBounds = [[number, number], [number, number]];

export interface FlyTarget {
  lat: number;
  lng: number;
  zoom: number;
  nonce: number;
}

interface ChronoState {
  // Tiempo
  currentYear: Year;
  isPlaying: boolean;
  playSpeed: PlaySpeed;
  setYear: (year: Year) => void;
  setPlaying: (playing: boolean) => void;
  togglePlaying: () => void;
  setPlaySpeed: (speed: PlaySpeed) => void;

  // Selección y modo guiado
  selectedCharacterId: string | null;
  activeStep: number | null;
  selectCharacter: (id: string | null) => void;
  goToStep: (index: number) => void;
  nextStep: () => void;
  prevStep: () => void;

  // Filtros
  activeEra: EraId | 'all';
  roleFilter: CharacterRole | 'all';
  searchQuery: string;
  showAllActive: boolean;
  setEra: (era: EraId | 'all') => void;
  setRole: (role: CharacterRole | 'all') => void;
  setSearch: (q: string) => void;
  toggleAllActive: () => void;

  // Mapa
  activeLayers: Record<LayerKey, boolean>;
  mapBounds: MapBounds | null;
  mapZoom: number;
  flyTarget: FlyTarget | null;
  toggleLayer: (layer: LayerKey) => void;
  setMapView: (bounds: MapBounds, zoom: number) => void;
  flyTo: (lat: number, lng: number, zoom?: number) => void;

  // UI
  leftPanelOpen: boolean;
  drawerOpen: boolean;
  drawerTab: DrawerTab;
  toggleLeftPanel: () => void;
  setDrawerOpen: (open: boolean) => void;
  setDrawerTab: (tab: DrawerTab) => void;
}


export const useChronoStore = create<ChronoState>()((set, get) => ({
  currentYear: -2085,
  isPlaying: false,
  playSpeed: 1,
  setYear: (year) => {
    const y = clampYear(Math.round(year));
    const id = get().selectedCharacterId;
    const c = id ? getCharacterById(id) : undefined;
    set({ currentYear: y, activeStep: c ? stepIndexAtYear(c, y) : null });
  },
  setPlaying: (isPlaying) => set({ isPlaying }),
  togglePlaying: () => set((s) => ({ isPlaying: !s.isPlaying })),
  setPlaySpeed: (playSpeed) => set({ playSpeed }),

  selectedCharacterId: null,
  activeStep: null,
  selectCharacter: (id) => {
    if (!id) {
      set({ selectedCharacterId: null, activeStep: null, drawerOpen: false });
      return;
    }
    const c = getCharacterById(id);
    if (!c || !c.waypoints.length) return;
    const { currentYear } = get();
    const first = c.waypoints[0];
    const last = c.waypoints[c.waypoints.length - 1];
    set({
      selectedCharacterId: id,
      drawerOpen: true,
      drawerTab: 'profile',
      isPlaying: false,
      leftPanelOpen: isCompactNow() ? false : get().leftPanelOpen,
    });
    // Si el año actual cae dentro de su recorrido, conservamos el año y volamos a su posición.
    if (currentYear >= first.year && currentYear <= last.year) {
      const step = stepIndexAtYear(c, currentYear);
      const [lat, lng] = positionAt(c, currentYear);
      set({ activeStep: step });
      get().flyTo(lat, lng, c.waypoints[step]?.zoom ?? 7);
    } else {
      get().goToStep(0);
    }
  },
  goToStep: (index) => {
    const c = get().selectedCharacterId ? getCharacterById(get().selectedCharacterId!) : undefined;
    if (!c) return;
    const i = Math.max(0, Math.min(c.waypoints.length - 1, index));
    const w = c.waypoints[i];
    set({ activeStep: i, currentYear: w.year, isPlaying: false });
    get().flyTo(w.lat, w.lng, w.zoom ?? 7);
  },
  nextStep: () => {
    const { activeStep } = get();
    get().goToStep((activeStep ?? -1) + 1);
  },
  prevStep: () => {
    const { activeStep } = get();
    get().goToStep(Math.max(0, (activeStep ?? 0) - 1));
  },

  activeEra: 'all',
  roleFilter: 'all',
  searchQuery: '',
  showAllActive: true,
  setEra: (activeEra) => set({ activeEra }),
  setRole: (roleFilter) => set({ roleFilter }),
  setSearch: (searchQuery) => set({ searchQuery }),
  toggleAllActive: () => set((s) => ({ showAllActive: !s.showAllActive })),

  activeLayers: { routes: true, monuments: true, labels: true, regions: true },
  mapBounds: null,
  mapZoom: isMobileNow() ? 4 : 5,
  flyTarget: null,
  toggleLayer: (layer) => set((s) => ({ activeLayers: { ...s.activeLayers, [layer]: !s.activeLayers[layer] } })),
  setMapView: (mapBounds, mapZoom) => set({ mapBounds, mapZoom }),
  flyTo: (lat, lng, zoom = 7) => set({ flyTarget: { lat, lng, zoom, nonce: Date.now() + Math.random() } }),

  leftPanelOpen: !isCompactNow(),
  drawerOpen: false,
  drawerTab: 'profile',
  toggleLeftPanel: () => set((s) => ({ leftPanelOpen: !s.leftPanelOpen })),
  setDrawerOpen: (drawerOpen) => set({ drawerOpen }),
  setDrawerTab: (drawerTab) => set({ drawerTab }),
}));
