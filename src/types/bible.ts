/**
 * ChronoMap Bíblico Pro — Esquema de datos relacional.
 *
 * Convención de años: enteros con signo. Negativo = a.C., positivo = d.C.
 * (ej. -2091 = 2091 a.C.). No existe el año 0 en la cronología histórica.
 *
 * Diseñado para mapear 1:1 a tablas de Supabase/PostGIS:
 *   characters, waypoints (FK character_id, geography(Point)), monuments.
 */

export type Year = number;

export type EraId = 'era1' | 'era2' | 'era3' | 'era4' | 'era5';

export type CharacterRole =
  | 'Patriarca'
  | 'Matriarca'
  | 'Rey'
  | 'Profeta'
  | 'Juez'
  | 'Apóstol'
  | 'Mesías'
  | 'Sacerdote'
  | 'Sabio'
  | 'Líder'
  | 'Reina'
  | 'Escriba'
  | 'Gobernador'
  | 'Evangelista'
  | 'Discípulo';

/** Nivel de confianza de la fecha. Las fechas antiguas dependen del sistema cronológico. */
export type DateCertainty = 'tradicional' | 'aproximada' | 'documentada';

export interface EraInfo {
  id: EraId;
  name: string;
  fullName: string;
  startYear: Year;
  endYear: Year;
  color: string;
  description: string;
}

export interface Waypoint {
  step: number;
  year: Year;
  locationName: string;
  lat: number;
  lng: number;
  eventTitle: string;
  description: string;
  scriptureRef: string;
  scriptureText: string;
  /** Nivel de zoom sugerido para el flyTo de esta etapa (por defecto 7). */
  zoom?: number;
  /** Ubicación tradicional o debatida (Edén, Ur, Uz…). */
  locationCertainty?: 'segura' | 'probable' | 'tradicional';
}

export interface PhysicalReconstruction {
  ethnicity: string;
  hairAndBeard: string;
  typicalClothing: string;
  heightAndBuild: string;
  historicalNotes: string;
}

/** Parámetros del retrato ilustrado vectorial (generado en SVG, sin imágenes externas). */
export interface PortraitSpec {
  gender: 'male' | 'female';
  age: 'young' | 'adult' | 'elder';
  skinTone: string;
  hairColor: string;
  beard: 'none' | 'short' | 'full' | 'long';
  headwear: 'none' | 'headband' | 'turban' | 'veil' | 'priestly' | 'egyptian' | 'crown';
  robeColor: string;
  accentColor: string;
}

export interface ScriptureRef {
  ref: string;
  text: string;
  note?: string;
}

export interface Character {
  id: string;
  name: string;
  hebrewOrGreekName: string;
  meaningOfName: string;
  era: EraId;
  role: CharacterRole;
  birthYear: Year;
  deathYear: Year;
  activeStartYear: Year;
  activeEndYear: Year;
  dateCertainty: DateCertainty;
  chronologyNote?: string;
  physicalReconstruction: PhysicalReconstruction;
  portrait: PortraitSpec;
  spiritualContext: string;
  waypoints: Waypoint[];
  /** Pasajes adicionales (fuera de su recorrido) para la pestaña de Escrituras. */
  relatedScriptures?: ScriptureRef[];
}

export type MonumentType = 'Ciudad' | 'Templo' | 'Altar' | 'Fortaleza' | 'Tumba';

export type MonumentStatus = 'future' | 'active' | 'ruins';

export interface MonumentHistoryEvent {
  year: Year;
  status: Exclude<MonumentStatus, 'future'>;
  note: string;
}

export interface MonumentOrCity {
  id: string;
  name: string;
  modernName: string;
  lat: number;
  lng: number;
  type: MonumentType;
  builtYear: Year;
  destroyedYear: Year | null;
  rebuiltYear: Year | null;
  destructionReason: string;
  spiritualStatus: string;
  description: string;
  /** 1 = siempre visible al alejar; 3 = sólo con zoom cercano (zoom semántico). */
  importance: 1 | 2 | 3;
  /** Destrucciones/reconstrucciones posteriores a rebuiltYear (ej. Templo en 70 d.C.). */
  laterHistory?: MonumentHistoryEvent[];
  relatedCharacterIds?: string[];
}

export interface RegionLabel {
  id: string;
  name: string;
  lat: number;
  lng: number;
  /** Rango de años en que el nombre es pertinente. */
  fromYear: Year;
  toYear: Year;
  size: 'lg' | 'md' | 'sm';
  water?: boolean;
}

/** Relación documentada entre dos personajes (para preguntas y respuestas). */
export interface CharacterRelation {
  a: string;
  b: string;
  /** Frase completa que describe la relación. */
  text: string;
  ref?: string;
}
