import { useEffect } from 'react';
import { MapView } from '@/components/map/MapView';
import { ExplorerPanel, focusSearch } from '@/components/panel/ExplorerPanel';
import { TimelineDock } from '@/components/timeline/TimelineDock';
import { CharacterDrawer } from '@/components/drawer/CharacterDrawer';
import { useChronoStore } from '@/store/useChronoStore';

/** Atajos: Ctrl/⌘+K o / = buscar · Espacio = play/pausa · ← / → = etapa anterior/siguiente · Esc = cerrar ficha. */
function useKeyboardShortcuts() {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        focusSearch();
        return;
      }
      const target = e.target as HTMLElement;
      if (target.closest('input, textarea, select, [contenteditable="true"]')) return;
      const s = useChronoStore.getState();
      if (e.key === '/') {
        e.preventDefault();
        focusSearch();
      } else if (e.code === 'Space') {
        e.preventDefault();
        s.togglePlaying();
      } else if (e.key === 'ArrowRight' && s.selectedCharacterId) {
        s.nextStep();
      } else if (e.key === 'ArrowLeft' && s.selectedCharacterId) {
        s.prevStep();
      } else if (e.key === 'Escape') {
        if (s.drawerOpen) s.setDrawerOpen(false);
        else s.selectCharacter(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
}

export default function App() {
  useKeyboardShortcuts();
  return (
    <div className="relative h-full w-full overflow-hidden bg-sand font-sans text-ink">
      <MapView />
      <div className="vignette pointer-events-none absolute inset-0 z-[400]" />
      {/* Capa de interfaz dentro de las zonas seguras del iPhone (isla dinámica, barra de inicio) */}
      <div className="safe-area pointer-events-none absolute z-[600]">
        <ExplorerPanel />
        <CharacterDrawer />
        <TimelineDock />
      </div>
    </div>
  );
}
