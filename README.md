# ChronoMap Bíblico Pro

Atlas histórico interactivo de la narrativa bíblica (Génesis → Apocalipsis) sobre cartografía real:
53 personajes, rutas animadas, ciudades que se construyen y caen, contemporáneos y preguntas y respuestas.

**Ver en línea:** https://papota26.github.io/chronomap-biblico-pro/

Es una página estática: funciona sin servidor, sin cuentas, sin claves de API y sin ningún servicio de IA.
El mapa base es vectorial e integrado (costas de Natural Earth); las teselas externas son opcionales (`VITE_USE_TILES=1`).

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # typecheck estricto + build de producción
npm run build:artifact  # un único HTML autocontenido (mapa vectorial sin teselas externas)
```

### Publicación
Cada `push` a `main` compila el sitio y lo publica en la rama `gh-pages`
(`.github/workflows/deploy.yml`). GitHub Pages debe servir esa rama:
**Settings → Pages → Build and deployment → Source: Deploy from a branch → `gh-pages` / `(root)`**.

## Arquitectura

```
src/
├── types/bible.ts              Esquema estricto (Character, Waypoint, MonumentOrCity, EraInfo…)
├── data/
│   ├── index.ts                Agregador + índices O(1) (getCharacterById) + validación en DEV
│   ├── eras.ts                 5 eras, colores por rol, rótulos de regiones antiguas
│   ├── era1_patriarchs.ts      ✅ Adán, Noé, Abraham, Sara, Lot, Melquisedec, Isaac, Jacob, José, Job
│   ├── era2_exodus_judges.ts   ✅ Moisés, Aarón, Miriam, Josué, Rahab, Débora, Gedeón, Sansón, Rut, Samuel
│   ├── era3_kingdoms_prophets.ts ✅ Saúl, David, Salomón, Elías, Eliseo, Jonás, Amós, Oseas, Isaías, Ezequías, Josías, Jeremías
│   ├── era4_exile_return.ts    ✅ Daniel, Ezequiel, Ester, Zorobabel, Esdras, Nehemías, Malaquías
│   ├── era5_new_testament.ts   ✅ Jesús, María, Juan el Bautista, Pedro, Juan, Mateo, Marcos, Lucas, Pablo, Bernabé, Timoteo, Santiago, María Magdalena, Esteban
│   ├── relations.ts            ✅ 56 relaciones documentadas (para preguntas y respuestas)
│   ├── helpers.ts              Catálogo de lugares y fichas antropológicas base
│   └── monuments_cities.ts     ✅ 38 ciudades, templos, altares, fortalezas y tumbas
├── store/useChronoStore.ts     Zustand: currentYear, selectedCharacterId, activeEra, roleFilter,
│                               activeLayers, mapBounds, activeStep, flyTarget, play…
├── lib/
│   ├── timeline.ts             Escala no lineal por tramos (yearToPos / posToYear)
│   ├── geo.ts                  Interpolación de posición por año, estado de monumentos
│   ├── search.ts               Búsqueda insensible a tildes (personaje, lugar, libro, evento)
│   └── contemporaries.ts       Contemporáneos, solapamientos y generador de preguntas y respuestas
└── components/
    ├── map/                    MapView, CharacterRoute (ruta animada + nodos + pulso),
    │                           CharacterMarkers (clustering + spiderfy), MonumentLayer
    │                           (zoom semántico, oro ↔ terracota), RegionLabels, icons
    ├── panel/ExplorerPanel     Buscador, filtros de era y rol, "Todos los activos hoy", capas
    ├── timeline/TimelineDock   Play/pausa, velocidad, regla no lineal, modo historia guiada
    └── drawer/                 Ficha con 4 pestañas (perfil, cronología, contemporáneos, escrituras) + retrato SVG
```

### Decisiones clave
- **Años con signo** (−2091 = 2091 a.C.). El rango empieza en **4200 a.C.**, no en 2100, para que Adán y Noé
  (Era 1) existan en la línea de tiempo; el tramo primigenio está comprimido al 10 % de la regla.
- **Cronología temprana** (Éxodo 1446 a.C. → Abraham 2166 a.C.). Cada personaje lleva `dateCertainty`
  y `chronologyNote`; cada etapa puede marcar `locationCertainty` (Edén, Uz, Sodoma…).
- **Textos**: Reina-Valera 1909 (dominio público). La RVR1960 tiene derechos de autor.
- **Retratos**: SVG generados desde `portrait` (piel, cabello, barba, tocado, ropa). Sin imágenes
  de terceros y sin iconografía europea medieval.
- **Reproducción** avanza en espacio de *posición*, así la velocidad visual es uniforme pese a la escala no lineal.
- Lista para Supabase/PostGIS: `characters`, `waypoints(character_id, geography(Point))`, `monuments`.

### Atajos de teclado
`Ctrl+K` o `/` buscar · `Espacio` reproducir/pausar · `←/→` etapa anterior/siguiente · `Esc` cerrar ficha.

## Añadir personajes
Añade objetos `Character` (con `defineCharacter` y el catálogo `P` de `helpers.ts`) al archivo de su era. No hace falta tocar nada más:
filtros, contadores, búsqueda, clustering y regla temporal los recogen automáticamente.
En desarrollo, `data/index.ts` avisa por consola si una etapa está fuera de orden cronológico.
