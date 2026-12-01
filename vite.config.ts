import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';

// `vite build --mode artifact` genera un único HTML autocontenido (sin teselas externas).
export default defineConfig(({ mode }) => ({
  base: './',
  plugins: [react(), ...(mode === 'artifact' ? [viteSingleFile()] : [])],
  define: mode === 'artifact' ? { 'import.meta.env.VITE_OFFLINE_BASEMAP': JSON.stringify('1') } : {},
  resolve: {
    alias: { '@': new URL('./src', import.meta.url).pathname },
  },
  build:
    mode === 'artifact'
      ? { outDir: 'dist-artifact' }
      : {
          rollupOptions: {
            output: { manualChunks: { leaflet: ['leaflet', 'react-leaflet', 'react-leaflet-cluster'] } },
          },
        },
}));
