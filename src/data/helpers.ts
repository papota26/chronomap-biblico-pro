import type { Character, PhysicalReconstruction, PortraitSpec, Waypoint } from '@/types/bible';

/**
 * Utilidades para escribir los archivos de datos de forma compacta y sin errores:
 * catálogo de lugares (coordenadas únicas reutilizables), constructor de etapas y
 * fichas antropológicas base por época.
 */

export interface Place {
  name: string;
  lat: number;
  lng: number;
  certainty?: Waypoint['locationCertainty'];
}

const pl = (name: string, lat: number, lng: number, certainty?: Place['certainty']): Place => ({ name, lat, lng, certainty });

export const P = {
  // Egipto y Sinaí
  gosen: pl('Gosén (delta oriental)', 30.787, 31.821),
  ramses: pl('Ramsés (Pi-Ramsés)', 30.8, 31.835),
  nilo: pl('Ribera del Nilo, Bajo Egipto', 30.05, 31.22, 'probable'),
  madian: pl('Tierra de Madián', 28.4, 35.2, 'probable'),
  horeb: pl('Monte Horeb / Sinaí', 28.539, 33.975, 'tradicional'),
  marRojo: pl('Mar Rojo (cruce; ubicación debatida)', 29.95, 32.58, 'tradicional'),
  cades: pl('Cades-barnea', 30.65, 34.42, 'probable'),
  hor: pl('Monte Hor', 30.32, 35.4, 'tradicional'),
  nebo: pl('Monte Nebo', 31.768, 35.725),
  moab: pl('Campos de Moab', 31.83, 35.62),
  tafnes: pl('Tafnes (Egipto)', 30.86, 32.18, 'probable'),
  alejandria: pl('Alejandría', 31.2, 29.92),
  egipto: pl('Egipto', 30.04, 31.23, 'tradicional'),
  // Canaán / Israel
  gilgal: pl('Gilgal', 31.86, 35.48, 'probable'),
  jerico: pl('Jericó', 31.8711, 35.444),
  hai: pl('Hai', 31.9168, 35.2615, 'probable'),
  siquem: pl('Siquem', 32.2137, 35.2817),
  gabaon: pl('Gabaón', 31.847, 35.185),
  silo: pl('Silo', 32.055, 35.29),
  timnatSera: pl('Timnat-sera', 32.03, 35.12, 'probable'),
  palmeraDebora: pl('Palmera de Débora (entre Ramá y Betel)', 31.9, 35.22, 'probable'),
  tabor: pl('Monte Tabor', 32.687, 35.39),
  meguido: pl('Meguido', 32.585, 35.185),
  ofra: pl('Ofra de Abiezer', 32.6, 35.3, 'probable'),
  harod: pl('Fuente de Harod', 32.55, 35.357),
  zora: pl('Zora', 31.776, 34.98),
  timnat: pl('Timnat', 31.78, 34.91),
  sorec: pl('Valle de Sorec', 31.75, 34.94),
  gaza: pl('Gaza', 31.5, 34.46),
  belen: pl('Belén', 31.7049, 35.2038),
  rama: pl('Ramá', 31.84, 35.23),
  mizpa: pl('Mizpa', 31.88, 35.22, 'probable'),
  gabaa: pl('Gabaa de Saúl', 31.82, 35.23),
  micmas: pl('Micmas', 31.87, 35.28),
  endor: pl('Endor', 32.63, 35.39),
  gilboa: pl('Monte Gilboa', 32.47, 35.42),
  ela: pl('Valle de Ela', 31.69, 34.96),
  adulam: pl('Cueva de Adulam', 31.65, 34.97),
  engadi: pl('En-gadi', 31.46, 35.39),
  hebron: pl('Hebrón', 31.5326, 35.0998),
  jerusalen: pl('Jerusalén', 31.7767, 35.2345),
  templo: pl('Templo de Jerusalén', 31.778, 35.2354),
  mahanaim: pl('Mahanaim', 32.19, 35.63, 'probable'),
  ezionGeber: pl('Ezión-geber', 29.55, 34.98, 'probable'),
  tisbe: pl('Tisbe de Galaad', 32.36, 35.78, 'probable'),
  querit: pl('Arroyo de Querit', 32.1, 35.6, 'tradicional'),
  sarepta: pl('Sarepta de Sidón', 33.46, 35.3),
  carmelo: pl('Monte Carmelo', 32.668, 35.088),
  jezreel: pl('Jezreel', 32.556, 35.33),
  samaria: pl('Samaria', 32.2803, 35.1974),
  jordanJerico: pl('Río Jordán, frente a Jericó', 31.84, 35.54),
  abelMehola: pl('Abel-mehola', 32.33, 35.55, 'probable'),
  sunem: pl('Sunem', 32.6, 35.33),
  dotan: pl('Dotán', 32.4211, 35.2004),
  gatHefer: pl('Gat-hefer', 32.74, 35.32),
  jope: pl('Jope', 32.054, 34.752),
  tecoa: pl('Tecoa', 31.64, 35.24),
  betel: pl('Betel', 31.927, 35.24),
  anatot: pl('Anatot', 31.81, 35.26),
  laquis: pl('Laquis', 31.565, 34.849),
  siloe: pl('Estanque de Siloé, Jerusalén', 31.7706, 35.2353),
  lida: pl('Lida', 31.95, 34.89),
  // Mesopotamia y Persia
  ninive: pl('Nínive', 36.3594, 43.1528),
  babilonia: pl('Babilonia', 32.5363, 44.4209),
  quebar: pl('Tel-abib, junto al río Quebar', 32.1, 45.2, 'probable'),
  susa: pl('Susa (Susán)', 32.1894, 48.2575),
  ulai: pl('Río Ulai, junto a Susa', 32.2, 48.3, 'probable'),
  // Galilea y Judea (s. I)
  ainKarem: pl('Ain Karem (montaña de Judea)', 31.768, 35.161, 'tradicional'),
  nazaret: pl('Nazaret', 32.7019, 35.2978),
  cana: pl('Caná de Galilea', 32.746, 35.342, 'tradicional'),
  capernaum: pl('Capernaúm', 32.8807, 35.5752),
  bienaventuranzas: pl('Monte de las Bienaventuranzas', 32.881, 35.557, 'tradicional'),
  cesareaFilipo: pl('Cesarea de Filipo', 33.248, 35.694),
  betabara: pl('Betábara, al otro lado del Jordán', 31.837, 35.55, 'probable'),
  desiertoJudea: pl('Desierto de Judea', 31.7, 35.38),
  betsaida: pl('Betsaida', 32.91, 35.63, 'probable'),
  magdala: pl('Magdala', 32.825, 35.517),
  maqueronte: pl('Fortaleza de Maqueronte', 31.56, 35.62),
  enon: pl('Enón, junto a Salim', 32.4, 35.55, 'probable'),
  getsemani: pl('Getsemaní', 31.779, 35.24),
  golgota: pl('Gólgota', 31.7784, 35.2296, 'tradicional'),
  olivos: pl('Monte de los Olivos', 31.778, 35.244),
  aposento: pl('Aposento alto, Jerusalén', 31.7717, 35.2289, 'tradicional'),
  sicar: pl('Sicar (pozo de Jacob)', 32.2094, 35.285),
  // Mundo grecorromano
  cesarea: pl('Cesarea Marítima', 32.5, 34.89),
  antioquia: pl('Antioquía de Siria', 36.2, 36.16),
  tarso: pl('Tarso de Cilicia', 36.9177, 34.8928),
  damasco: pl('Damasco', 33.5117, 36.2913),
  caminoDamasco: pl('Camino de Damasco', 33.3, 36.0, 'tradicional'),
  arabia: pl('Arabia (Nabatea)', 31.0, 36.6, 'probable'),
  chipre: pl('Salamina, Chipre', 35.18, 33.9),
  pafos: pl('Pafos, Chipre', 34.756, 32.41),
  perge: pl('Perge de Panfilia', 36.96, 30.85),
  antioquiaPisidia: pl('Antioquía de Pisidia', 38.306, 31.19),
  listra: pl('Listra', 37.58, 32.45),
  troas: pl('Troas', 39.75, 26.16),
  filipos: pl('Filipos', 41.013, 24.284),
  tesalonica: pl('Tesalónica', 40.64, 22.94),
  atenas: pl('Atenas (Areópago)', 37.9715, 23.7257),
  corinto: pl('Corinto', 37.906, 22.879),
  efeso: pl('Éfeso', 37.9395, 27.3417),
  mileto: pl('Mileto', 37.53, 27.278),
  malta: pl('Malta', 35.95, 14.41),
  roma: pl('Roma', 41.8925, 12.4853),
  vaticano: pl('Colina Vaticana, Roma', 41.9022, 12.4539, 'tradicional'),
  patmos: pl('Isla de Patmos', 37.31, 26.55),
  grecia: pl('Acaya (Grecia)', 38.32, 23.32, 'tradicional'),
} satisfies Record<string, Place>;

type WaypointInput = Omit<Waypoint, 'step'>;

/** Crea una etapa a partir de un lugar del catálogo. */
export function wp(
  year: number,
  place: Place,
  eventTitle: string,
  description: string,
  scriptureRef: string,
  scriptureText: string,
  opts: { zoom?: number; name?: string } = {},
): WaypointInput {
  return {
    year,
    locationName: opts.name ?? place.name,
    lat: place.lat,
    lng: place.lng,
    zoom: opts.zoom ?? 9,
    locationCertainty: place.certainty,
    eventTitle,
    description,
    scriptureRef,
    scriptureText,
  };
}

type CharacterInput = Omit<Character, 'waypoints' | 'activeStartYear' | 'activeEndYear'> & {
  activeStartYear?: number;
  activeEndYear?: number;
  waypoints: WaypointInput[];
};

/** Numera las etapas y deduce el período activo a partir del recorrido. */
export function defineCharacter(input: CharacterInput): Character {
  const waypoints = input.waypoints.map((w, i) => ({ ...w, step: i + 1 }));
  return {
    ...input,
    activeStartYear: input.activeStartYear ?? waypoints[0]?.year ?? input.birthYear,
    activeEndYear: input.activeEndYear ?? waypoints[waypoints.length - 1]?.year ?? input.deathYear,
    waypoints,
  };
}

export const SKIN = { semitic: '#9A6A48', deep: '#8A5B3B', light: '#A87A55', egyptian: '#8C5A38', persian: '#A37452' };
export const HAIR = { black: '#1E1611', dark: '#2A1E16', brown: '#3A2A1E', salt: '#7E766B', grey: '#B9B2A6' };

export const portrait = (p: Partial<PortraitSpec>): PortraitSpec => ({
  gender: 'male',
  age: 'adult',
  skinTone: SKIN.semitic,
  hairColor: HAIR.dark,
  beard: 'full',
  headwear: 'headband',
  robeColor: '#8B6A45',
  accentColor: '#C59B27',
  ...p,
});

/** Fichas antropológicas base por época (se combinan con detalles propios de cada personaje). */
export const LOOK: Record<string, PhysicalReconstruction> = {
  egyptHebrew: {
    ethnicity: 'Hebreo (semita occidental) nacido en el delta del Nilo, en una comunidad de origen cananeo.',
    hairAndBeard: 'Cabello negro y rizado; barba cerrada, a diferencia de los egipcios, que se afeitaban.',
    typicalClothing: 'Túnica de lino o lana hasta la rodilla, manto de pastor, cinturón y sandalias; en el desierto, ropa de lana y tiendas de pelo de cabra.',
    heightAndBuild: 'Estatura media del Bronce Tardío (~1,62–1,67 m en varones); complexión enjuta de pastor y trabajador.',
    historicalNotes: 'Las pinturas de Beni Hasan y de la tumba de Rejmira (s. XV a.C.) muestran a obreros semitas en Egipto fabricando ladrillos, con barbas y faldellines de colores.',
  },
  bronzeCanaan: {
    ethnicity: 'Cananeo / amorreo de la costa y las colinas de Canaán (Bronce Tardío).',
    hairAndBeard: 'Cabello negro y largo; los varones con barba, las mujeres con el pelo recogido o cubierto.',
    typicalClothing: 'Túnicas de lana teñida con bordes ribeteados y mantos envolventes, como en los marfiles de Meguido.',
    heightAndBuild: 'Estatura media (~1,55 m en mujeres, ~1,65 m en varones).',
    historicalNotes: 'Los marfiles de Meguido (s. XIII a.C.) y las cartas de Amarna describen la sociedad urbana cananea de la época.',
  },
  ironIsraelite: {
    ethnicity: 'Israelita de las colinas centrales (Edad del Hierro).',
    hairAndBeard: 'Cabello negro rizado, hasta la nuca, sujeto con una cinta; barba espesa y recortada. Las mujeres llevaban el pelo largo bajo un manto.',
    typicalClothing: 'Túnica de lana hasta la pantorrilla, manto (simlah) que servía de abrigo nocturno, cinturón de cuero y sandalias.',
    heightAndBuild: 'Estatura media (~1,65 m en varones); dieta de cereales, aceite, higos y lácteos.',
    historicalNotes: 'Los relieves del asedio de Laquis (701 a.C.) y el Obelisco Negro de Salmanasar III (que muestra al rey Jehú) son los retratos contemporáneos más fieles de israelitas y judaítas.',
  },
  ironRoyal: {
    ethnicity: 'Israelita / judaíta de la corte (Edad del Hierro).',
    hairAndBeard: 'Cabello negro rizado y barba cuidada, perfumados con aceite.',
    typicalClothing: 'Túnica larga de lino fino o lana teñida de púrpura o escarlata, manto con flecos, diadema o corona de oro, sello real.',
    heightAndBuild: 'Estatura media de la época, salvo casos señalados por el texto.',
    historicalNotes: 'Los relieves asirios y los sellos hebreos (bullae) con nombres reales permiten reconstruir el atuendo cortesano.',
  },
  exile: {
    ethnicity: 'Judaíta deportado a Mesopotamia o nacido en el exilio.',
    hairAndBeard: 'Cabello negro y barba; en la corte, peinado y barba al estilo babilonio o persa.',
    typicalClothing: 'Túnica y manto de lana; en la corte, ropas largas de corte persa con mangas amplias, como en los relieves de Persépolis.',
    heightAndBuild: 'Estatura media (~1,65 m en varones).',
    historicalNotes: 'Las tablillas de Al-Yahudu ("la ciudad de Judá") documentan a familias judías en Babilonia entre 572 y 477 a.C.',
  },
  persianCourt: {
    ethnicity: 'Judaíta de la diáspora en la corte persa aqueménida.',
    hairAndBeard: 'Varones: barba rizada larga al estilo persa. Mujeres: cabello largo trenzado.',
    typicalClothing: 'Vestidos plisados de mangas amplias, tiaras y joyas de oro, como en los frisos de Susa y Persépolis.',
    heightAndBuild: 'Estatura media de la época.',
    historicalNotes: 'Los frisos de ladrillo vidriado de Susa (s. V a.C.) muestran la moda cortesana del palacio de Asuero (Jerjes I).',
  },
  firstCentury: {
    ethnicity: 'Judío galileo o judeo del siglo I, de rasgos mediterráneos orientales.',
    hairAndBeard: 'Cabello oscuro corto o hasta la nuca y barba corta: los judíos del s. I no solían llevar el pelo largo (1 Co 11:14), según estudios como los de Joan Taylor.',
    typicalClothing: 'Túnica de lana sin teñir hasta la rodilla, manto (himation) con flecos rituales (tzitzit), cinturón y sandalias de cuero.',
    heightAndBuild: 'Estatura media ~1,65 m; complexión de trabajador manual, curtido por el sol.',
    historicalNotes: 'Los restos óseos de la Judea del s. I y los tejidos del Desierto de Judea permiten reconstruir su aspecto físico y su vestimenta.',
  },
  firstCenturyWoman: {
    ethnicity: 'Judía galilea del siglo I.',
    hairAndBeard: 'Cabello oscuro largo, recogido y cubierto en público.',
    typicalClothing: 'Túnica larga de lana teñida (las mujeres podían usar colores), manto sobre la cabeza y los hombros, sandalias.',
    heightAndBuild: 'Estatura media femenina ~1,50–1,55 m.',
    historicalNotes: 'Los tejidos hallados en la Cueva de las Cartas (Nahal Hever) muestran túnicas de mujer con bandas de color.',
  },
  greekDiaspora: {
    ethnicity: 'Judío helenista o gentil del Mediterráneo oriental, ciudadano del mundo grecorromano.',
    hairAndBeard: 'Cabello corto; barba corta o rasurado, según la costumbre griega.',
    typicalClothing: 'Túnica y manto griego (himation), sandalias de viaje y una bolsa de cuero; ropa de lana para el invierno (2 Ti 4:13).',
    heightAndBuild: 'Estatura media; viajero acostumbrado a recorrer largas distancias a pie.',
    historicalNotes: 'Las vías romanas y las rutas marítimas del Mediterráneo hicieron posibles los grandes viajes misioneros.',
  },
};

export const look = (base: PhysicalReconstruction, over: Partial<PhysicalReconstruction>): PhysicalReconstruction => ({
  ...base,
  ...over,
});
