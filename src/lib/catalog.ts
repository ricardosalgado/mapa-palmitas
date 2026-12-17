/**
 * Catálogo del Mapa Interactivo del Corregimiento San Sebastián de Palmitas.
 * Aquí vive la configuración declarativa: grupos, capas, simbología, mapas base,
 * semillas curatoriales y el resultado de la investigación de fuentes/repositorios.
 * Agregar un tema nuevo = agregar una entrada en LAYERS (o usar el formulario
 * "Nueva capa" del visor, que escribe en la misma tabla).
 */

export type GeometryKind = "Point" | "LineString" | "Polygon";

export type GrupoId =
  | "territorio"
  | "movilidad"
  | "turismo"
  | "servicios"
  | "cultura"
  | "ambiental";

export const GROUPS: { id: GrupoId; nombre: string; color: string; blurb: string }[] = [
  {
    id: "territorio",
    nombre: "Territorio y límites",
    color: "#f0a202",
    blurb: "Límite del corregimiento, veredas y centros poblados.",
  },
  {
    id: "movilidad",
    nombre: "Movilidad y red de caminos",
    color: "#56cfe1",
    blurb: "Vías, caminos veredales, senderos y transporte.",
  },
  {
    id: "turismo",
    nombre: "Turismo y hospedaje",
    color: "#ff6f59",
    blurb: "Posadas, alojamientos y fincas de vocación turística.",
  },
  {
    id: "servicios",
    nombre: "Bienes y servicios",
    color: "#8ac926",
    blurb: "Comercio, abastecimiento, salud, educación y servicios públicos.",
  },
  {
    id: "cultura",
    nombre: "Cultura y patrimonio",
    color: "#ef476f",
    blurb: "Lugares históricos, culturales, religiosos y de memoria.",
  },
  {
    id: "ambiental",
    nombre: "Ambiental y topográfico",
    color: "#2a9d8f",
    blurb: "Hidrografía, cerros, bosques, reservas y relieve.",
  },
];

export type LayerDef = {
  slug: string;
  nombre: string;
  grupo: GrupoId;
  descripcion: string;
  geometrias: GeometryKind[];
  color: string;
  icono: string;
  orden: number;
  visiblePorDefecto?: boolean;
  editable?: boolean;
  fuente?: string;
  licencia?: string;
  /** Archivo en data/osm/ que alimenta la capa (importador OSM). */
  osmFile?: string;
};

export const LAYERS: LayerDef[] = [
  {
    slug: "limite-corregimiento",
    nombre: "Límite del corregimiento",
    grupo: "territorio",
    descripcion:
      "Polígono oficial del Corregimiento 50 – San Sebastián de Palmitas (Decreto 346 de 2000), geometría comunitaria de OpenStreetMap.",
    geometrias: ["Polygon"],
    color: "#f0a202",
    icono: "boundary",
    orden: 10,
    visiblePorDefecto: true,
    editable: false,
    osmFile: "limite-corregimiento",
    fuente: "OpenStreetMap relación 3541284 / Alcaldía de Medellín",
    licencia: "ODbL 1.0",
  },
  {
    slug: "veredas-oficiales",
    nombre: "Veredas (8) – puntos de referencia",
    grupo: "territorio",
    descripcion:
      "Las 8 veredas reconocidas por la Gerencia de Corregimientos: La Suiza, La Sucia, Urquitá, Palmitas Sector Central, Volcana-Guayabal, La Frisola, La Aldea y Potrera-Miserenga. Los polígonos oficiales deben incorporarse desde GeoMedellín/Catastro; aquí se anclan puntos de referencia con su evidencia.",
    geometrias: ["Point"],
    color: "#ffd166",
    icono: "vereda",
    orden: 20,
    visiblePorDefecto: true,
    fuente: "Gerencia de Corregimientos (2022) + anclajes OSM",
    licencia: "CC BY-SA 4.0 (datos del Distrito) / ODbL (anclajes)",
  },
  {
    slug: "veredas-centros-poblados",
    nombre: "Centros poblados y localidades (OSM)",
    grupo: "territorio",
    descripcion:
      "Poblados, caseríos y localidades mapeadas por la comunidad: San Sebastián de Palmitas, La Frisola, La Aldea, Ventiadero, El Tambo, Chuscal, Tutaina, El Guamal, La Cabuyera, La Botella.",
    geometrias: ["Point", "Polygon"],
    color: "#e9c46a",
    icono: "village",
    orden: 30,
    osmFile: "veredas-centros-poblados",
    fuente: "OpenStreetMap (place=*)",
    licencia: "ODbL 1.0",
  },
  {
    slug: "red-vial-caminos",
    nombre: "Red de caminos y vías",
    grupo: "movilidad",
    descripcion:
      "Red vial completa del corregimiento: la Ruta 62 (Vía Medellín – San Jerónimo) con el Túnel Fernando Gómez Martínez, la Antigua Vía al Mar, vías veredales pavimentadas, placas huella, caminos de herradura, senderos y escalinatas.",
    geometrias: ["LineString"],
    color: "#56cfe1",
    icono: "road",
    orden: 40,
    visiblePorDefecto: true,
    osmFile: "red-vial-caminos",
    fuente: "OpenStreetMap (highway=*)",
    licencia: "ODbL 1.0",
  },
  {
    slug: "transporte-movilidad",
    nombre: "Paraderos y transporte",
    grupo: "movilidad",
    descripcion:
      "Paraderos de bus, puntos de transporte público y equipamientos de movilidad. Capa vacía en OSM: es candidata inmediata para mapeo colaborativo.",
    geometrias: ["Point"],
    color: "#48bfe3",
    icono: "bus",
    orden: 50,
    osmFile: "transporte-movilidad",
    fuente: "OpenStreetMap (highway=bus_stop)",
    licencia: "ODbL 1.0",
  },
  {
    slug: "alojamiento-posadas",
    nombre: "Posadas y alojamientos",
    grupo: "turismo",
    descripcion:
      "Hoteles, posadas, hostales, glamping, cabañas y zonas de camping. Ejemplo real detectado: Oasis Paisa Glamping.",
    geometrias: ["Point", "Polygon"],
    color: "#ff6f59",
    icono: "bed",
    orden: 60,
    visiblePorDefecto: true,
    osmFile: "alojamiento-posadas",
    fuente: "OpenStreetMap (tourism=*) + Registro Nacional de Turismo",
    licencia: "ODbL 1.0",
  },
  {
    slug: "fincas-vocacion-turistica",
    nombre: "Fincas de vocación turística",
    grupo: "turismo",
    descripcion:
      "Predios rurales con vocación de agroturismo: farmyards, huertos, reservas privadas y emprendimientos de turismo rural comunitario.",
    geometrias: ["Point", "Polygon"],
    color: "#ff9f1c",
    icono: "farm",
    orden: 70,
    visiblePorDefecto: true,
    osmFile: "fincas-vocacion-turistica",
    fuente: "OpenStreetMap (landuse/tourism) + aporte comunitario",
    licencia: "ODbL 1.0",
  },
  {
    slug: "miradores-paisajisticos",
    nombre: "Miradores y altos paisajísticos",
    grupo: "turismo",
    descripcion:
      "Altos y cerros con valor escénico propuestos como miradores (Alto Contento, Cerro del Padre Amaya, Alto de Boquerón, Peña de Don Félix). Capa creada a partir de cumbres reales de OSM, con estado 'por verificar' en campo.",
    geometrias: ["Point"],
    color: "#f4a261",
    icono: "viewpoint",
    orden: 80,
    fuente: "Curaduría del piloto sobre picos OSM (natural=peak)",
    licencia: "ODbL 1.0",
  },
  {
    slug: "gastronomia",
    nombre: "Gastronomía y paradores",
    grupo: "servicios",
    descripcion:
      "Restaurantes, paradores, estaderos, cafés y tiendas de comida: Parador Rancho Alegre, Parador Aldea, La Mona, Estadero Fonda El Arriero, Estadero El Moino.",
    geometrias: ["Point", "Polygon"],
    color: "#8ac926",
    icono: "food",
    orden: 90,
    visiblePorDefecto: true,
    osmFile: "gastronomia",
    fuente: "OpenStreetMap (amenity=restaurant/cafe/bar)",
    licencia: "ODbL 1.0",
  },
  {
    slug: "comercio-abastecimiento",
    nombre: "Comercio y abastecimiento",
    grupo: "servicios",
    descripcion:
      "Tiendas, mercados, estaciones de servicio, bancos y cajeros: puntos de suministro de bienes para habitantes y visitantes.",
    geometrias: ["Point", "Polygon"],
    color: "#a7c957",
    icono: "shop",
    orden: 100,
    osmFile: "comercio-abastecimiento",
    fuente: "OpenStreetMap (shop=*, amenity=fuel/bank/marketplace)",
    licencia: "ODbL 1.0",
  },
  {
    slug: "salud-educacion-servicios",
    nombre: "Salud, educación y servicios públicos",
    grupo: "servicios",
    descripcion:
      "Instituciones educativas rurales (CER La Volcana, La Potrera, La Aldea, La Frisola, Luis Mesa Villa), puesto de policía, Casa de Gobierno y servicios de salud.",
    geometrias: ["Point", "Polygon"],
    color: "#6a994e",
    icono: "service",
    orden: 110,
    visiblePorDefecto: true,
    osmFile: "salud-educacion-servicios",
    fuente: "OpenStreetMap (amenity=*, healthcare=*)",
    licencia: "ODbL 1.0",
  },
  {
    slug: "patrimonio-historico-cultural",
    nombre: "Patrimonio histórico y cultural",
    grupo: "cultura",
    descripcion:
      "Biblioteca de Palmitas, templos, monumentos, sitios de memoria, casas patrimoniales y equipamientos culturales. Capa prioritaria para enriquecimiento colaborativo.",
    geometrias: ["Point", "Polygon"],
    color: "#ef476f",
    icono: "heritage",
    orden: 120,
    visiblePorDefecto: true,
    osmFile: "patrimonio-historico-cultural",
    fuente: "OpenStreetMap (historic=*, amenity=place_of_worship/library) + Wikidata",
    licencia: "ODbL 1.0",
  },
  {
    slug: "hidrografia",
    nombre: "Hidrografía",
    grupo: "ambiental",
    descripcion:
      "33 quebradas con nombre propio (La Suiza, La Sucia, La Frisola, La Volcana, La Miserenga, La Potrera, El Tambo, Chachafruto, La Cangreja, Las Azules…) más cauces menores. Referencia clave para límites veredales naturales.",
    geometrias: ["LineString"],
    color: "#2a9d8f",
    icono: "water",
    orden: 130,
    osmFile: "hidrografia",
    fuente: "OpenStreetMap (waterway=*)",
    licencia: "ODbL 1.0",
  },
  {
    slug: "naturaleza-paisaje",
    nombre: "Naturaleza, cerros y bosques",
    grupo: "ambiental",
    descripcion:
      "Cumbres (Cerro del Padre Amaya, Alto Contento, Alto de Boquerón, Cerro de la Cajetilla), reservas (Reserva La Volcana Miserenga), bosques, jardines y elementos naturales.",
    geometrias: ["Point", "Polygon"],
    color: "#40916c",
    icono: "tree",
    orden: 140,
    osmFile: "naturaleza-paisaje",
    fuente: "OpenStreetMap (natural=*, leisure=*)",
    licencia: "ODbL 1.0",
  },
];

/* ------------------------------------------------------------------ mapas base */

export type BasemapDef = {
  id: string;
  nombre: string;
  tiles: string[];
  attribution: string;
  maxzoom?: number;
  uiScheme: "light" | "dark";
};

export const BASEMAPS: BasemapDef[] = [
  {
    id: "claro",
    nombre: "Claro (CARTO)",
    tiles: [
      "https://a.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}.png",
      "https://b.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}.png",
      "https://c.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}.png",
    ],
    attribution: "© OpenStreetMap contributors, © CARTO",
    uiScheme: "light",
  },
  {
    id: "topo",
    nombre: "Topográfico (OpenTopoMap)",
    tiles: [
      "https://a.tile.opentopomap.org/{z}/{x}/{y}.png",
      "https://b.tile.opentopomap.org/{z}/{x}/{y}.png",
      "https://c.tile.opentopomap.org/{z}/{x}/{y}.png",
    ],
    attribution: "© OpenStreetMap contributors, SRTM | © OpenTopoMap (CC-BY-SA)",
    maxzoom: 17,
    uiScheme: "light",
  },
  {
    id: "satelite",
    nombre: "Satélite (Esri)",
    tiles: [
      "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
    ],
    attribution: "Imagery © Esri, Maxar, Earthstar Geographics",
    uiScheme: "dark",
  },
  {
    id: "oscuro",
    nombre: "Oscuro (CARTO)",
    tiles: [
      "https://a.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}.png",
      "https://b.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}.png",
    ],
    attribution: "© OpenStreetMap contributors, © CARTO",
    uiScheme: "dark",
  },
  {
    id: "osm",
    nombre: "OSM estándar",
    tiles: ["https://tile.openstreetmap.org/{z}/{x}/{y}.png"],
    attribution: "© OpenStreetMap contributors",
    uiScheme: "light",
  },
];

export const DEM_SOURCE = {
  id: "relieve-terrarium",
  tiles: ["https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png"],
  encoding: "terrarium" as const,
  maxzoom: 12,
  attribution: "AWS Terrain Tiles (Mapzen/Nextzen, USGS SRTM) — datos abiertos",
};

/** Centro y zoom inicial del corregimiento. */
export const MAP_CENTER: [number, number] = [-75.6942, 6.3265];
export const MAP_ZOOM = 12.2;
/** Límite aproximado del corregimiento para encuadres. */
export const MAP_BOUNDS: [[number, number], [number, number]] = [
  [-75.728, 6.252],
  [-75.646, 6.383],
];

/* --------------------------------------------- semilla curatorial (veredas) */

export type SeedFeature = {
  sourceKey: string;
  nombre: string;
  descripcion?: string;
  categoria?: string;
  vereda?: string;
  estado?: string;
  precision?: string;
  lon: number;
  lat: number;
  fuente?: string;
  fuenteUrl?: string;
  properties?: Record<string, unknown>;
};

export const VEREDAS_OFICIALES: SeedFeature[] = [
  {
    sourceKey: "vereda-palmitas-central",
    nombre: "Vereda Palmitas – Sector Central",
    vereda: "Palmitas Sector Central",
    descripcion:
      "Cabecera corregimental: parque principal, Casa de Gobierno, parroquia, estación de policía, biblioteca y comercio concentrado.",
    lat: 6.3439,
    lon: -75.6908,
    precision: "aproximada",
    estado: "publicado",
    fuente: "Gerencia de Corregimientos (2022) + anclaje OSM place=village",
    fuenteUrl: "https://www.openstreetmap.org/relation/3541284",
  },
  {
    sourceKey: "vereda-la-frisola",
    nombre: "Vereda La Frisola",
    vereda: "La Frisola",
    descripcion:
      "Sector sur del corregimiento, con Centro Educativo Rural La Frisola y acceso por la vía Veredas Frisola – La Suiza.",
    lat: 6.29479,
    lon: -75.68819,
    precision: "aproximada",
    estado: "publicado",
    fuente: "Anclaje OSM place=hamlet + CER La Frisola",
  },
  {
    sourceKey: "vereda-la-aldea",
    nombre: "Vereda La Aldea",
    vereda: "La Aldea",
    descripcion: "Sector occidental, con Centro Educativo Rural La Aldea y el Parador Aldea.",
    lat: 6.3409,
    lon: -75.70345,
    precision: "aproximada",
    estado: "publicado",
    fuente: "Anclaje OSM place=locality + CER La Aldea",
  },
  {
    sourceKey: "vereda-la-suiza",
    nombre: "Vereda La Suiza",
    vereda: "La Suiza",
    descripcion:
      "Corredor de la vía Vereda La Suiza (terciaria), con escuela veredal y quebrada La Suiza.",
    lat: 6.32102,
    lon: -75.70462,
    precision: "aproximada",
    estado: "publicado",
    fuente: "Anclaje OSM amenity=school 'Vereda la Suiza'",
  },
  {
    sourceKey: "vereda-volcana-guayabal",
    nombre: "Vereda Volcana – Guayabal",
    vereda: "Volcana Guayabal",
    descripcion:
      "Sector central-occidental con el Centro Educativo Rural La Volcana y la quebrada La Volcana.",
    lat: 6.33297,
    lon: -75.69411,
    precision: "aproximada",
    estado: "publicado",
    fuente: "Anclaje OSM CER La Volcana",
  },
  {
    sourceKey: "vereda-potrera-miserenga",
    nombre: "Vereda Potrera – Miserenga",
    vereda: "Potrero Miserenga",
    descripcion:
      "Sector norte con el CER La Potrera, la quebrada La Miserenga y la Reserva La Volcana Miserenga.",
    lat: 6.35648,
    lon: -75.69995,
    precision: "aproximada",
    estado: "publicado",
    fuente: "Anclaje OSM CER La Potrera + reserva natural",
  },
  {
    sourceKey: "vereda-la-sucia",
    nombre: "Vereda La Sucia",
    vereda: "La Sucia",
    descripcion:
      "Sector suroccidental asociado a la quebrada La Sucia, en el límite con San Cristóbal / Ebéjico.",
    lat: 6.31164,
    lon: -75.71133,
    precision: "aproximada",
    estado: "por_verificar",
    fuente: "Anclaje referencial: quebrada La Sucia (OSM)",
  },
  {
    sourceKey: "vereda-urquita",
    nombre: "Vereda Urquitá",
    vereda: "Urquitá",
    descripcion:
      "Centro poblado Urquitá reportado en el plano oficial de la Gerencia de Corregimientos (2022). Sin anclaje en OSM: requiere georreferenciación contra la fuente oficial (Catálogo de Mapas, ficha 5003).",
    lat: 6.303,
    lon: -75.701,
    precision: "por_georreferenciar",
    estado: "por_verificar",
    fuente:
      "Plano 'Veredas del Corregimiento San Sebastián de Palmitas', Gerencia de Corregimientos, 26/07/2022",
    fuenteUrl:
      "https://corregimientos.antioquia.gov.co/wp-content/uploads/2022/09/Co.-San-Sebastian-de-Palmitas.pdf",
  },
];

/** Capa demostrativa creada a partir de cumbres reales de OSM. */
export const MIRADORES: SeedFeature[] = [
  {
    sourceKey: "mirador-alto-contento",
    nombre: "Mirador Alto Contento",
    vereda: "Potrero Miserenga",
    descripcion: "Alto de 2.900 m s. n. m. aprox. con vista al valle de Aburrá; propuesta de mirador.",
    lat: 6.36667,
    lon: -75.7,
    estado: "por_verificar",
    precision: "aproximada",
    fuente: "Curaduría del piloto sobre OSM natural=peak",
    properties: { elevacion_m: 2900, propuesta: true },
  },
  {
    sourceKey: "mirador-padre-amaya",
    nombre: "Mirador Cerro del Padre Amaya",
    vereda: "La Frisola",
    descripcion:
      "Cerro icónico del occidente cercano (municipio de Ebéjico/San Jerónimo); punto de partida de caminatas y ruta de parapente.",
    lat: 6.28024,
    lon: -75.6869,
    estado: "por_verificar",
    precision: "aproximada",
    fuente: "Curaduría del piloto sobre OSM natural=peak",
    properties: { elevacion_m: 3250, propuesta: true },
  },
  {
    sourceKey: "mirador-alto-boqueron",
    nombre: "Mirador Alto de Boquerón",
    vereda: "Palmitas Sector Central",
    descripcion: "Balcón natural sobre el cañón y la vía al mar; conexión con la quebrada Boqueroncito.",
    lat: 6.33352,
    lon: -75.65402,
    estado: "por_verificar",
    precision: "aproximada",
    fuente: "Curaduría del piloto sobre OSM natural=peak",
    properties: { propuesta: true },
  },
  {
    sourceKey: "mirador-pena-don-felix",
    nombre: "Mirador Peña de Don Félix",
    vereda: "La Suiza",
    descripcion: "Formación rocosa con valor escénico y de memoria local; acceso por camino veredal.",
    lat: 6.32229,
    lon: -75.66818,
    estado: "por_verificar",
    precision: "aproximada",
    fuente: "Curaduría del piloto sobre OSM natural=peak",
    properties: { propuesta: true },
  },
];

/* ------------------------------------------------------- fuentes/repositorios */

export type SourceSeed = {
  nombre: string;
  tipo: "dato_oficial" | "comunidad" | "herramienta" | "repositorio" | "documento" | "geoservicio";
  url: string;
  descripcion: string;
  aprovechamiento: string;
  licencia: string;
  formato: string;
  prioridad: number;
};

export const SOURCES: SourceSeed[] = [
  {
    nombre: "GeoMedellín – portal geográfico del Distrito",
    tipo: "geoservicio",
    url: "https://www.medellin.gov.co/geomedellin",
    descripcion:
      "Portal único de información geográfica de Medellín: geovisor 'Mapas Medellín', datos abiertos, geoservicios y estándares.",
    aprovechamiento:
      "Fuente primaria de límites veredales, equipamientos, espacio público y POT. Publicar vía WMS/WFS o descargar GDB/SHP/KML e importarlo al visor.",
    licencia: "CC BY-SA 4.0",
    formato: "GDB, SHP, KML, WMS/WFS",
    prioridad: 1,
  },
  {
    nombre: "Datos abiertos espaciales GeoMedellín",
    tipo: "dato_oficial",
    url: "https://www.medellin.gov.co/geomedellin/datosAbiertos",
    descripcion:
      "Descargas por temáticas: ordenamiento territorial, movilidad, medio ambiente, infraestructura y catastro, desarrollo económico.",
    aprovechamiento: "Carga masiva de capas base (manzanas, lotes, vías, equipamientos) al importador GeoJSON.",
    licencia: "CC BY-SA 4.0",
    formato: "GDB, SHP, KML",
    prioridad: 1,
  },
  {
    nombre: "ArcGIS Hub – GeoMedellín Open Data",
    tipo: "dato_oficial",
    url: "https://geomedellin-m-medellin.opendata.arcgis.com/",
    descripcion:
      "Portal de datos abiertos del Distrito sobre ArcGIS Hub: descarga en GeoJSON, CSV, KML, GeoTIFF y enlaces a GeoServices/WFS/WMS.",
    aprovechamiento:
      "Endpoint ideal para el agente importador: entrega GeoJSON directo y permite consultas por FeatureServer (paginación + filtro por corregimiento).",
    licencia: "Datos abiertos del Distrito",
    formato: "GeoJSON, FeatureServer REST, WFS",
    prioridad: 1,
  },
  {
    nombre: "Catálogo de Mapas – Corregimiento 50 San Sebastián de Palmitas",
    tipo: "documento",
    url: "https://www.medellin.gov.co/giscatalogacion/srv/api/records/0a0a0e6a-1252-44c4-a519-a003531c755b",
    descripcion:
      "Registro de metadatos ISO 19139 con la división político-administrativa del corregimiento según Decreto 346 de 2000 y sus 8 veredas.",
    aprovechamiento:
      "Documento rector de los límites veredales; de aquí se deriva la capa 'veredas-oficiales' y la solicitud formal de la geometría vectorial.",
    licencia: "CC BY-SA 4.0",
    formato: "PDF + metadatos ISO 19139",
    prioridad: 1,
  },
  {
    nombre: "Ficha cartográfica vereda Urquitá (5003)",
    tipo: "documento",
    url: "https://www.medellin.gov.co/giscatalogacion/srv/api/records/7795428f-71ad-4ebf-863a-49a5d4bdacd5",
    descripcion: "Plano de lotes y nomenclatura de la vereda Urquitá (escala 1:13.000).",
    aprovechamiento: "Georreferenciar la vereda Urquitá, hoy sin anclaje en OSM, y validar predios turísticos.",
    licencia: "CC BY-SA 4.0",
    formato: "PDF",
    prioridad: 2,
  },
  {
    nombre: "Gerencia de Corregimientos de Antioquia – plano de veredas (2022)",
    tipo: "documento",
    url: "https://corregimientos.antioquia.gov.co/wp-content/uploads/2022/09/Co.-San-Sebastian-de-Palmitas.pdf",
    descripcion:
      "Plano oficial 'Veredas del Corregimiento San Sebastián de Palmitas' con las 8 veredas, centros poblados, vías y drenajes (MAGNA CTM12).",
    aprovechamiento:
      "Lista autorizada de veredas y referencia visual para digitalizar límites si el Distrito no entrega el vector.",
    licencia: "Uso institucional público",
    formato: "PDF cartográfico",
    prioridad: 2,
  },
  {
    nombre: "OpenStreetMap – relación 3541284 (límite del corregimiento)",
    tipo: "comunidad",
    url: "https://www.openstreetmap.org/relation/3541284",
    descripcion:
      "Geometría comunitaria del límite de San Sebastián de Palmitas, mantenida por la comunidad OSM Colombia.",
    aprovechamiento:
      "Se usa como polígono de recorte del importador y como capa base 'Límite del corregimiento' del visor.",
    licencia: "ODbL 1.0",
    formato: "Relación OSM / GeoJSON",
    prioridad: 1,
  },
  {
    nombre: "OSM Wiki Medellín (índice de comunas y corregimientos)",
    tipo: "documento",
    url: "https://wiki.openstreetmap.org/wiki/Medell%C3%ADn",
    descripcion: "Tabla de relaciones OSM de las 16 comunas y los 5 corregimientos de Medellín.",
    aprovechamiento: "Inventario de IDs OSM para automatizar la sincronización periódica del corregimiento.",
    licencia: "CC BY-SA",
    formato: "Wiki",
    prioridad: 3,
  },
  {
    nombre: "polygons.openstreetmap.fr",
    tipo: "herramienta",
    url: "https://polygons.openstreetmap.fr/",
    descripcion: "Servicio que convierte una relación OSM en GeoJSON/WKT listo para usar.",
    aprovechamiento:
      "Descarga directa del límite (get_geojson.py?id=3541284); ya está integrado en scripts/import-osm.py.",
    licencia: "ODbL 1.0",
    formato: "GeoJSON",
    prioridad: 1,
  },
  {
    nombre: "Overpass API / overpass-turbo",
    tipo: "herramienta",
    url: "https://overpass-turbo.eu/",
    descripcion:
      "API de consulta de OSM. Espejos usados por el extractor: kumi.systems, maps.mail.ru, private.coffee, osm.ch.",
    aprovechamiento:
      "Sincronización programada de vías, hidrografía, POI y equipamientos; el extractor ya implementa reintentos multi-espejo.",
    licencia: "ODbL 1.0",
    formato: "JSON/OSMXML -> GeoJSON",
    prioridad: 1,
  },
  {
    nombre: "Metabolism of Cities Data Hub – Comunas y corregimientos",
    tipo: "repositorio",
    url: "https://data.metabolismofcities.org/library/maps/35283/view/",
    descripcion: "Distribución en CSV, GeoJSON y Shapefile de comunas y corregimientos de Medellín.",
    aprovechamiento: "Respaldo del límite del corregimiento y centroides para etiquetado.",
    licencia: "Abierta (cita requerida)",
    formato: "GeoJSON, SHP, CSV",
    prioridad: 3,
  },
  {
    nombre: "SIATA – Sistema de Alertas Tempranas del Valle de Aburrá",
    tipo: "geoservicio",
    url: "https://www.siata.gov.co/sitioweb/",
    descripcion: "Redes de monitoreo de lluvia, calidad del aire, nivel de quebradas y amenazas.",
    aprovechamiento:
      "Capa de riesgo y clima para turismo rural (alertas por creciente de quebradas, deslizamientos).",
    licencia: "Datos abiertos AMVA",
    formato: "WMS, API JSON",
    prioridad: 2,
  },
  {
    nombre: "Datos abiertos Área Metropolitana del Valle de Aburrá",
    tipo: "dato_oficial",
    url: "https://datosabiertos.metropol.gov.co/",
    descripcion:
      "Datos metropolitanos de ordenamiento territorial, movilidad, medio ambiente y desarrollo económico.",
    aprovechamiento: "Corredores viales, transporte público rural, cobertura vegetal y conectividad ecológica.",
    licencia: "CC BY 4.0",
    formato: "CSV, GeoJSON, SHP",
    prioridad: 2,
  },
  {
    nombre: "IGAC / Catastro Antioquia",
    tipo: "dato_oficial",
    url: "https://www.igac.gov.co/",
    descripcion:
      "Cartografía base oficial, marco geoestadístico, ortofotos, modelos de elevación y cartografía 1:100.000 usada por los planos del corregimiento.",
    aprovechamiento:
      "Referencia topográfica autorizada (MAGNA-SIRGAS / CTM12), curvas de nivel y predios para fincas turísticas.",
    licencia: "Datos abiertos con atribución",
    formato: "SHP, GeoTIFF, WMS",
    prioridad: 2,
  },
  {
    nombre: "DANE – divisiones político-administrativas",
    tipo: "dato_oficial",
    url: "https://www.dane.gov.co/",
    descripcion: "Marco geoestadístico nacional, códigos de corregimientos y veredas (DANE 05001).",
    aprovechamiento: "Identificadores oficiales para unir estadísticas (población, pobreza, turismo) al mapa.",
    licencia: "Abierta",
    formato: "SHP, GeoJSON, CSV",
    prioridad: 3,
  },
  {
    nombre: "Registro Nacional de Turismo (RNT)",
    tipo: "dato_oficial",
    url: "https://rnt.confecamaras.co/",
    descripcion: "Registro obligatorio de prestadores de servicios turísticos (posadas, agencias, fincas).",
    aprovechamiento:
      "Validar y georreferenciar alojamientos y fincas de vocación turística: cruce razón social + dirección + vereda.",
    licencia: "Pública",
    formato: "Consulta web / CSV",
    prioridad: 2,
  },
  {
    nombre: "uMap (OpenStreetMap Francia)",
    tipo: "herramienta",
    url: "https://umap.openstreetmap.fr/es/",
    descripcion: "Plataforma colaborativa de mapas sobre Leaflet con edición abierta y export GeoJSON.",
    aprovechamiento:
      "Alternativa de bajo costo para talleres comunitarios: la comunidad dibuja en uMap y el agente importa el GeoJSON resultante a este visor.",
    licencia: "WTFPL / datos ODbL",
    formato: "GeoJSON, KML, GPX",
    prioridad: 2,
  },
  {
    nombre: "Mapillary / KartaView",
    tipo: "comunidad",
    url: "https://www.mapillary.com/",
    descripcion: "Fotomapeo colaborativo a nivel de calle (imágenes georreferenciadas).",
    aprovechamiento:
      "Verificación visual de caminos, señalización, posadas y patrimonio sin salir a campo; insumo para los agentes de QA.",
    licencia: "CC BY-SA (imágenes)",
    formato: "API de imágenes",
    prioridad: 3,
  },
  {
    nombre: "HOT Tasking Manager",
    tipo: "herramienta",
    url: "https://tasks.hotosm.org/",
    descripcion: "Plataforma de mapeo humanitario por tareas para campañas de voluntariado OSM.",
    aprovechamiento:
      "Organizar jornadas de mapeo de caminos y viviendas de Palmitas con la comunidad y universidades.",
    licencia: "BSD / ODbL",
    formato: "Proyectos OSM",
    prioridad: 3,
  },
  {
    nombre: "MapLibre GL JS",
    tipo: "repositorio",
    url: "https://github.com/maplibre/maplibre-gl-js",
    descripcion: "Visor de mapas vectoriales/raster de código abierto, sin token ni costo por uso.",
    aprovechamiento: "Motor del visor: capas dinámicas, hillshade, terreno 3D y popups.",
    licencia: "BSD-3-Clause",
    formato: "npm",
    prioridad: 1,
  },
  {
    nombre: "Turf.js",
    tipo: "repositorio",
    url: "https://turfjs.org/",
    descripcion: "Análisis geoespacial en JavaScript (buffers, intersecciones, Voronoi, distancias).",
    aprovechamiento:
      "Asignar vereda a cada punto, calcular distancias de senderos y validar topología en el navegador y en el servidor.",
    licencia: "MIT",
    formato: "npm",
    prioridad: 2,
  },
  {
    nombre: "QGIS + PostGIS",
    tipo: "repositorio",
    url: "https://qgis.org/",
    descripcion: "Stack SIG de escritorio y base de datos espacial de referencia.",
    aprovechamiento:
      "Edición experta, digitalización de límites veredales y migración futura de jsonb a columnas geometry con índices GiST.",
    licencia: "GPL / GPL",
    formato: "QGIS project, SQL",
    prioridad: 2,
  },
  {
    nombre: "AWS Terrain Tiles (Terrarium DEM)",
    tipo: "dato_oficial",
    url: "https://registry.opendata.aws/terrain-tiles/",
    descripcion: "Modelo digital de elevación global abierto (SRTM/NED) en codificación terrarium.",
    aprovechamiento: "Sombreado de relieve (hillshade) y terreno 3D para lectura topográfica del corregimiento.",
    licencia: "Datos abiertos",
    formato: "PNG (terrarium)",
    prioridad: 2,
  },
  {
    nombre: "OpenTopoMap",
    tipo: "geoservicio",
    url: "https://opentopomap.org/",
    descripcion: "Cartografía topográfica con curvas de nivel derivada de OSM + SRTM.",
    aprovechamiento: "Mapa base topográfico gratuito para la lectura de pendientes y altos.",
    licencia: "CC-BY-SA",
    formato: "Tiles raster",
    prioridad: 2,
  },
  {
    nombre: "Wikidata / Wikimedia Commons",
    tipo: "repositorio",
    url: "https://www.wikidata.org/",
    descripcion: "Base de conocimiento estructurado y repositorio de imágenes libres.",
    aprovechamiento:
      "Enriquecer lugares históricos y culturales con descripciones, fechas y fotografías para las fichas del visor.",
    licencia: "CC0 / CC BY-SA",
    formato: "API SPARQL/REST",
    prioridad: 3,
  },
];

/* --------------------------------------------------- investigación y método */

export const RESEARCH = {
  titulo: "Método recomendado y estado del arte cartográfico de Palmitas",
  resumen:
    "No existe hoy un mapa interactivo público, único y actualizable que integre las capas turísticas, patrimoniales, de servicios y de límites veredales del corregimiento San Sebastián de Palmitas. Lo oficial está disperso en el catálogo de mapas del Distrito (PDF y geodatabases de descarga) y lo comunitario vive en OpenStreetMap, con buena cobertura de vías, hidrografía y cumbres pero cobertura débil en posadas, fincas turísticas, comercio y patrimonio. La solución más efectiva y permanente es un visor web propio (MapLibre GL JS) sobre una base GeoJSON/PostgreSQL administrada por API, con importadores automáticos (Overpass, ArcGIS Hub, GeoMedellín) y un flujo colaborativo con moderación — todo operable por agentes de IA.",
  hallazgos: [
    {
      titulo: "1. Lo oficial existe, pero no está pensado para la web",
      detalle:
        "El Distrito publica el plano del Corregimiento 50 y las fichas por vereda en su Catálogo de Mapas (PDF, escala 1:17.000 y 1:13.000, Decreto 346 de 2000) y ofrece descargas GDB/SHP/KML en GeoMedellín y en su portal ArcGIS Hub. Hay también un geovisor institucional general ('Mapas Medellín'), pero no un visor temático del corregimiento con capas turísticas y colaborativas.",
      url: "https://www.medellin.gov.co/giscatalogacion/srv/api/records/0a0a0e6a-1252-44c4-a519-a003531c755b",
    },
    {
      titulo: "2. OpenStreetMap ya tiene la mejor base de caminos y geografía física",
      detalle:
        "De la extracción real hecha para este piloto (relación 3541284 recortada): 457 tramos viales —incluida la Ruta 62 Medellín–San Jerónimo, el Túnel Fernando Gómez Martínez, la Antigua Vía al Mar y 141 caminos/senderos (path, footway, bridleway, track)—, 111 cauces con 33 quebradas nombradas, 79 elementos naturales (cerros, reservas, bosques), 13 centros poblados y localidades, 12 equipamientos de salud/educación/gobierno y 7 establecimientos gastronómicos.",
      url: "https://www.openstreetmap.org/relation/3541284",
    },
    {
      titulo: "3. El vacío está en la capa económica-turística",
      detalle:
        "OSM solo reporta 1 alojamiento (Oasis Paisa Glamping), 4 predios con uso agropecuario y 2 elementos culturales (Biblioteca de Palmitas y un templo sin nombre). Es decir: posadas, fincas de vocación turística, tiendas y sitios de memoria deben capturarse con la comunidad — exactamente lo que habilita el módulo de aportes y moderación de este visor.",
      url: "https://rnt.confecamaras.co/",
    },
    {
      titulo: "4. Los límites veredales requieren gestión de dato oficial",
      detalle:
        "Las 8 veredas están documentadas (La Suiza, La Sucia, Urquitá, Palmitas Sector Central, Volcana-Guayabal, La Frisola, La Aldea, Potrera-Miserenga), pero los polígonos no se descargan públicamente con un clic: se solicitan al DAP mediante el formato FO-GINF 60 del procedimiento PR-GINF 024 de GeoMedellín. Mientras tanto el piloto publica puntos de referencia anclados a evidencia real (escuelas veredales, caseríos y quebradas) y deja lista la capa para recibir el polígono por importación.",
      url: "https://www.medellin.gov.co/es/departamento-administrativo-de-planeacion/instrumentos-informacion-geografica-del-distrito-de-medellin/geomedellin/",
    },
    {
      titulo: "5. Herramientas colaborativas listas para aprovechar",
      detalle:
        "uMap permite talleres comunitarios de dibujo en línea y exportar GeoJSON; HOT Tasking Manager organiza jornadas de mapeo; Mapillary aporta validación fotográfica; y el ecosistema MapLibre + Turf + PostGIS da el motor permanente sin costos de licencia.",
      url: "https://umap.openstreetmap.fr/es/",
    },
  ],
  comparativa: [
    {
      opcion: "Google My Maps / uMap",
      pros: "Cero desarrollo, edición comunitaria inmediata, export GeoJSON/KML.",
      contras: "Sin API propia ni modelo de datos, límites de objetos, dependencia de un tercero, sin capas topográficas ni moderación estructurada.",
      veredicto: "Útil para el taller de captura, no como sistema permanente.",
    },
    {
      opcion: "ArcGIS Online + Hub (GeoMedellín)",
      pros: "Datos oficiales ya publicados, visor potente, servicios WFS/FeatureServer.",
      contras: "Costo de créditos/suscripción para colaboradores externos, personalización limitada, gobernanza centralizada en el Distrito.",
      veredicto: "Fuente de datos prioritaria; no el visor propio del corregimiento.",
    },
    {
      opcion: "QGIS2Web / export estático",
      pros: "Rápido de generar desde QGIS, fiel cartográficamente.",
      contras: "Mapa congelado: sin actualización, sin aportes, sin búsqueda ni base de datos.",
      veredicto: "Descartado como producto final; QGIS sí entra como herramienta de edición.",
    },
    {
      opcion: "Leaflet + GeoJSON en GitHub Pages",
      pros: "Gratis, versión con git, colaboración por pull request.",
      contras: "La comunidad no puede aportar sin saber git; sin moderación, sin API, rendimiento limitado con miles de vértices.",
      veredicto: "Buena opción intermedia; el piloto la supera con BD + API.",
    },
    {
      opcion: "MapLibre GL JS + PostgreSQL/GeoJSON + API (elegida)",
      pros:
        "Visor vectorial rápido, capas ilimitadas activables, hillshade y terreno 3D, API REST para importar/aportar/moderar, base de datos permanente y consultable, agentes de IA pueden operar todo por HTTP.",
      contras: "Requiere despliegue y mantenimiento mínimo; exige política de moderación.",
      veredicto: "Método recomendado: es el que se implementó en este piloto.",
    },
    {
      opcion: "Kepler.gl / deck.gl sobre DuckDB-WASM",
      pros: "Visualización avanzada de grandes volúmenes, análisis 3D.",
      contras: "Orientado a analítica más que a publicación cívica colaborativa.",
      veredicto: "Complemento futuro para datos masivos (LiDAR, trayectorias GPS).",
    },
  ],
  arquitectura: [
    {
      capa: "1. Fuentes",
      detalle:
        "Overpass/OSM (vías, hidrografía, POI), polygons.openstreetmap.fr (límite), ArcGIS Hub y GeoMedellín (oficial), SIATA/AMVA (ambiental), RNT (turismo), uMap y comunidad (aportes).",
    },
    {
      capa: "2. Ingesta y normalización",
      detalle:
        "scripts/import-osm.py (reintentos multi-espejo, recorte por polígono, alias de propiedades en español) + POST /api/import para GeoJSON arbitrario + POST /api/layers para temas nuevos.",
    },
    {
      capa: "3. Almacenamiento",
      detalle:
        "PostgreSQL con layers, features (geometría GeoJSON en jsonb), contributions, sources, import_batches y activities. Se conservan features.id y layer_id para compatibilidad; migración futura a PostGIS cuando se validen los polígonos veredales.",
    },
    {
      capa: "4. Taxonomías y ejes transversales",
      detalle:
        "taxonomy_terms + feature_taxonomies normalizan vocaciones, productos, modalidades y funciones de red en relaciones muchos-a-muchos. /api/features serializa los códigos como arrays GeoJSON y combina filtros OR dentro de cada grupo y AND entre grupos. Las capas existentes siguen funcionando como colecciones de presentación.",
    },
    {
      capa: "5. API",
      detalle:
        "GET /api/layers, GET /api/features?vereda=&vocaciones=&productos=&modalidades=&funciones_red=…, POST /api/features, POST /api/contributions, PATCH /api/contributions/:id, POST /api/import, POST /api/layers, GET /api/stats y GET /api/sources.",
    },
    {
      capa: "6. Visor",
      detalle:
        "MapLibre GL JS con 5 mapas base, sombreado de relieve y terreno 3D, activación de capas, filtro territorial, filtros transversales por vocación/producto/modalidad/función de red, ficha con ejes y fuentes, búsqueda y aportes con clic en el mapa.",
    },
    {
      capa: "7. Gobernanza y planeación",
      detalle:
        "Aporte ciudadano -> cola de moderación -> publicación trazable. El panel Planeación presenta un catálogo documental con estado/vigencia y advertencias; todavía no dibuja determinantes ni genera relaciones espaciales automáticas con features.",
    },
  ],
  roadmapAgentes: [
    {
      fase: "Fase 0",
      titulo: "Descubrimiento de fuentes (agente investigador)",
      objetivo:
        "Inventariar geoportales, catálogos y repositorios; clasificar por licencia, formato y costo. Salida: tabla 'sources' de este visor.",
      tareas: [
        "Rastrear GeoMedellín, ArcGIS Hub, Catálogo de Mapas, Gerencia de Corregimientos, SIATA, AMVA, IGAC, DANE.",
        "Registrar IDs OSM útiles (relación 3541284) y espejos Overpass disponibles.",
      ],
      estado: "completada",
    },
    {
      fase: "Fase 1",
      titulo: "Extracción y normalización (agente de datos)",
      objetivo: "Convertir fuentes heterogéneas en GeoJSON por capas con atributos en español.",
      tareas: [
        "Ejecutar scripts/import-osm.py con reintentos multi-espejo y recorte al polígono del corregimiento.",
        "Publicar 4108 elementos OSM filtrados en 12 capas temáticas.",
      ],
      estado: "completada",
    },
    {
      fase: "Fase 2",
      titulo: "Modelo de datos y API (agente backend)",
      objetivo: "Persistencia permanente, idempotente y auditable.",
      tareas: [
        "Esquema Drizzle: layers, features, taxonomy_terms, feature_taxonomies, contributions, sources, import_batches y activities.",
        "Endpoints de consulta con filtros transversales, aporte, moderación, importación y creación de capas.",
      ],
      estado: "completada",
    },
    {
      fase: "Fase 3",
      titulo: "Visor interactivo (agente frontend)",
      objetivo: "Activación de capas, simbología por categoría, relieve y fichas.",
      tareas: [
        "MapLibre con 5 mapas base, hillshade y terreno 3D.",
        "Simbología por clase de vía (troncal, veredal, camino, sendero) y por tipo de punto.",
      ],
      estado: "completada",
    },
    {
      fase: "Fase 4",
      titulo: "Captura comunitaria (agente facilitador)",
      objetivo: "Llenar el vacío turístico: posadas, fincas, patrimonio, paraderos.",
      tareas: [
        "Taller con Junta Administradora Local y prestadores: captura en uMap o directo en el visor.",
        "Encuesta veredal con GPS del celular; el agente geocodifica y propone el feature.",
        "Cruce con el Registro Nacional de Turismo para validar alojamientos formales.",
      ],
      estado: "siguiente",
    },
    {
      fase: "Fase 5",
      titulo: "Límites veredales oficiales (agente gestor)",
      objetivo: "Reemplazar puntos de referencia por polígonos autorizados.",
      tareas: [
        "Radicar solicitud FO-GINF 60 ante el DAP (procedimiento PR-GINF 024).",
        "Importar GDB/SHP a GeoJSON y publicar la capa 'veredas-poligonos'.",
        "Asignar automáticamente la vereda a cada punto con Turf (point-in-polygon).",
      ],
      estado: "siguiente",
    },
    {
      fase: "Fase 6",
      titulo: "Operación permanente (agente curador)",
      objetivo: "Mantener el mapa vivo y confiable.",
      tareas: [
        "Sincronización mensual con Overpass y diff reportado en la bitácora.",
        "QA topológica: puntos fuera del polígono, duplicados, nombres vacíos, geometría inválida.",
        "Indicadores públicos: capas, objetos, aportes aprobados, cobertura por vereda.",
      ],
      estado: "siguiente",
    },
  ],
  gobernanza: [
    "Rol editor ciudadano: aporta puntos y descripciones; todo entra como 'propuesta pendiente'.",
    "Rol moderador (JAL, Gerencia de Corregimientos, universidad aliada): aprueba, corrige o rechaza con nota.",
    "Rol administrador de datos: ejecuta importadores, crea capas y mantiene la bitácora.",
    "Estados del dato: verificado_osm, publicado, por_verificar. Cada ficha muestra su estado y su fuente.",
    "Atribución obligatoria: © colaboradores de OpenStreetMap (ODbL) y Distrito de Medellín (CC BY-SA) según la capa.",
    "Licencia de salida sugerida para el agregado: CC BY-SA 4.0 con crédito a las fuentes originales.",
  ],
  riesgos: [
    {
      riesgo: "Límites veredales sin vector público descargable",
      mitigacion:
        "Solicitud formal al DAP + digitalización sobre el plano oficial y OpenTopoMap como respaldo temporal.",
    },
    {
      riesgo: "Inestabilidad de los espejos públicos de Overpass",
      mitigacion:
        "El extractor prueba cinco espejos con reintentos y guarda caché cruda en data/osm/_raw_*.json.",
    },
    {
      riesgo: "Política de uso de teselas de terceros (CARTO, OpenTopoMap, Esri)",
      mitigacion:
        "Uso no comercial con atribución; plan B: servir teselas propias desde tiles del Distrito o un MBTiles hospedado.",
    },
    {
      riesgo: "Aportes imprecisos o maliciosos",
      mitigacion:
        "Cola de moderación, validación geométrica (dentro del polígono del corregimiento) y trazabilidad por autor.",
    },
    {
      riesgo: "Obsolescencia del dato turístico (posadas que cierran)",
      mitigacion: "Campo 'última verificación' por objeto y campaña anual de revisión comunitaria.",
    },
  ],
};

/** Registro documental preliminar para el eje de planeación y gobernanza. */
export type PlanningInstrumentStatus =
  | "adoptado_publicado"
  | "historico_sustituido"
  | "periodo_en_ejecucion"
  | "en_formulacion"
  | "verificar_vigencia"
  | "revision_ajuste";

export const PLANNING_INSTRUMENTS: {
  id: string;
  titulo: string;
  tipo: string;
  autoridad: string;
  periodo: string;
  estado: PlanningInstrumentStatus;
  estadoLabel: string;
  alcance: string;
  fechaFuente: string;
  url: string;
  nota: string;
}[] = [
  {
    id: "pot-acuerdo-80-2026",
    titulo: "POT Medellín — Acuerdo 80 de 2026",
    tipo: "POT / acuerdo distrital",
    autoridad: "Concejo y Alcaldía de Medellín",
    periodo: "Revisión de mediano plazo",
    estado: "adoptado_publicado",
    estadoLabel: "Adoptado y publicado",
    alcance: "Distrito de Medellín; aplicar por predio y según cartografía oficial protocolizada.",
    fechaFuente: "Gaceta 6002 · 05-12-2026",
    url: "https://www.medellin.gov.co/statements/innovaciondigital/gacetas/consulta-publica/6002",
    nota: "El acuerdo fue sancionado el 03-12-2026. Antes de dibujar determinantes o restricciones en el mapa, contrastar el articulado y los anexos cartográficos definitivos; los tomos técnicos de trámite no los sustituyen.",
  },
  {
    id: "pot-acuerdo-48-2014-historico",
    titulo: "POT Medellín — Acuerdo 48 de 2014 (antecedente)",
    tipo: "POT / acuerdo distrital histórico",
    autoridad: "Concejo y Alcaldía de Medellín",
    periodo: "2014–2026 · sustituido como referencia por el Acuerdo 80 de 2026",
    estado: "historico_sustituido",
    estadoLabel: "Histórico · sustituido",
    alcance: "Antecedente normativo y cartográfico; útil para trazabilidad, no para presentar determinantes actuales.",
    fechaFuente: "Gaceta 4267 · 17-12-2014",
    url: "https://www.medellin.gov.co/normograma/docs/astrea/docs/a_conmed_0048_2014.htm",
    nota: "Conservar para comparar versiones y documentar linaje. No presentar sus mapas como cartografía vigente después de la adopción del Acuerdo 80 de 2026.",
  },
  {
    id: "pdd-medellin-2024-2027",
    titulo: "Plan de Desarrollo Distrital Medellín Te Quiere",
    tipo: "PDD",
    autoridad: "Distrito de Medellín",
    periodo: "2024–2027",
    estado: "adoptado_publicado",
    estadoLabel: "Adoptado · Acuerdo 003 de 2024",
    alcance: "Distrito; relacionar con programas rurales solo cuando la fuente oficial los identifique.",
    fechaFuente: "Adoptado en 2024",
    url: "https://www.medellin.gov.co/es/plan-de-desarrollo/",
    nota: "Instrumento marco distrital. No asignar una iniciativa a un punto del corregimiento si el documento solo define un alcance distrital o veredal.",
  },
  {
    id: "pdl-palmitas-ejecucion-2024-2027",
    titulo: "Programa de Ejecución / prioridades del PDL de Palmitas",
    tipo: "PDL / Programa de Ejecución",
    autoridad: "Planeación Local y Presupuesto Participativo",
    periodo: "2024–2027",
    estado: "periodo_en_ejecucion",
    estadoLabel: "Periodo 2024–2027 · verificar avance por iniciativa",
    alcance: "San Sebastián de Palmitas; documento de prioridades territoriales y movilidad, cultura y desarrollo local.",
    fechaFuente: "Documento del ciclo 2024–2027",
    url: "https://www.medellin.gov.co/ndesarrollo/wp-content/uploads/2023/03/Tarjetones-Corregimiento-50-San-Sebastian-de-Palmitas.pdf",
    nota: "El documento reúne ideas y prioridades. No equivale por sí solo a una obra financiada o ejecutada: conservar por separado priorización, formulación, financiación y estado de ejecución.",
  },
  {
    id: "pdl-palmitas-2028-2039",
    titulo: "PDL 2028–2039 — formulación participativa",
    tipo: "PDL",
    autoridad: "Distrito y comunidades de Medellín",
    periodo: "2028–2039",
    estado: "en_formulacion",
    estadoLabel: "En formulación",
    alcance: "Participación territorial en comunas y corregimientos, incluido Palmitas.",
    fechaFuente: "Proceso informado en 2026",
    url: "https://www.medellin.gov.co/es/sala-de-prensa/noticias/pdl-vuelve-al-territorio-para-construir-soluciones-con-la-gente-y-para-la-gente-de-medellin/",
    nota: "No presentar los resultados de participación como un plan adoptado. La geoencuesta o una propuesta comunitaria se registra como insumo, no como norma vigente.",
  },
  {
    id: "distrito-rural-campesino",
    titulo: "Distrito Rural Campesino (DRC) de Medellín",
    tipo: "Instrumento de planificación rural",
    autoridad: "Distrito de Medellín",
    periodo: "Resolución citada: 202250119479 de 2022",
    estado: "verificar_vigencia",
    estadoLabel: "Vigencia y anexos por verificar",
    alcance: "Unidades de gestión y gobernanza rural; confirmar delimitación aplicable a Palmitas.",
    fechaFuente: "Portal distrital consultado en 2026",
    url: "https://www.medellin.gov.co/es/corregimientos/comer-conexion-medellin-rural/gestiona-tu-ruralidad/distrito-rural-campesino/",
    nota: "El portal describe el DRC y espacios de gobernanza, pero el acto consolidado y sus anexos espaciales requieren contraste antes de georreferenciar unidades o atribuir restricciones.",
  },
  {
    id: "pomca-directos-cauca-aurra-aprobado",
    titulo: "POMCA Directos Río Cauca–Río Aurra (2620-02) — versión aprobada",
    tipo: "POMCA / determinante ambiental",
    autoridad: "Corantioquia",
    periodo: "Versión aprobada; acto y vigencia consolidada por verificar",
    estado: "verificar_vigencia",
    estadoLabel: "Versión aprobada · acto/cartografía por verificar",
    alcance: "Cuenca Directos Río Cauca–Río Aurra; verificar intersección exacta con Palmitas.",
    fechaFuente: "Portal de recurso hídrico consultado en 2026",
    url: "https://www.corantioquia.gov.co/gestion-integral-recurso-hidrico/",
    nota: "Separar la versión aprobada del proceso de ajuste. No publicar zonificación como restricción vigente hasta comprobar acto, cartografía oficial, escala y vigencia.",
  },
  {
    id: "pomca-directos-cauca-aurra-ajuste",
    titulo: "POMCA Directos Río Cauca–Río Aurra — proceso de revisión y ajuste",
    tipo: "Proceso de actualización de POMCA",
    autoridad: "Corantioquia",
    periodo: "Proceso declarado; estado actual por verificar",
    estado: "revision_ajuste",
    estadoLabel: "Revisión/ajuste · no equivale a versión adoptada",
    alcance: "Cuenca 2620-02; consultar las fases, documentos y cartografía del proceso en el CIA.",
    fechaFuente: "Acto de declaratoria y portal consultados en 2026",
    url: "https://www.corantioquia.gov.co/wp-content/uploads/2022/01/CADCENT_20141205_05062471.pdf",
    nota: "El ajuste en trámite no sustituye por sí mismo el instrumento aprobado. Confirmar el estado del proceso y el acto de adopción antes de cambiar el estatus normativo representado.",
  },
  {
    id: "politica-turismo-medellin-adoptada",
    titulo: "Política Pública de Turismo de Medellín — Acuerdos 020/2015 y 054/2017",
    tipo: "Política pública adoptada",
    autoridad: "Distrito de Medellín",
    periodo: "Adoptada en 2015; modificada en 2017 y reglamentada/ajustada en 2019–2020",
    estado: "adoptado_publicado",
    estadoLabel: "Adoptada · vigencia frente a nueva política por verificar",
    alcance: "Distrito; marco de política turística hasta que una nueva adopción la sustituya formalmente.",
    fechaFuente: "Portal oficial consultado en 2026",
    url: "https://www.medellin.gov.co/es/secretaria-de-turismo-y-entretenimiento/",
    nota: "El portal distrital identifica los acuerdos y decretos que adoptan, modifican y reglamentan la política. Mantenerla separada de la formulación 2026; verificar el acto consolidado antes de afirmar su vigencia jurídica exacta.",
  },
  {
    id: "politica-turismo-medellin-formulacion-2026",
    titulo: "Nueva Política Pública de Turismo de Medellín — formulación",
    tipo: "Proceso de formulación de política pública",
    autoridad: "Secretaría de Turismo y Entretenimiento",
    periodo: "Proceso participativo informado en 2026",
    estado: "en_formulacion",
    estadoLabel: "En formulación · no adoptada",
    alcance: "Distrito; registra el proceso, no una norma o determinante aplicable.",
    fechaFuente: "Proceso informado en 2026",
    url: "https://www.medellin.gov.co/es/sala-de-prensa/noticias/la-ruta-de-la-innovacion-publica-asi-se-construye-la-politica-publica-de-turismo-de-medellin/",
    nota: "No presentar propuestas, diagnósticos ni resultados participativos como política adoptada. Este registro no sustituye la política vigente hasta que se expida y publique un nuevo acto.",
  },
];

export const ESTADO_LABELS: Record<string, string> = {
  verificado_osm: "Verificado en OSM",
  publicado: "Publicado",
  por_verificar: "Por verificar en campo",
  pendiente: "Pendiente de moderación",
  aprobada: "Aprobada",
  rechazada: "Rechazada",
  referencia: "Referencia",
};

export const ROAD_CLASSES: {
  id: string;
  nombre: string;
  tipos: string[];
  color: string;
  ancho: number;
}[] = [
  {
    id: "troncal",
    nombre: "Troncal / vía nacional (Ruta 62)",
    tipos: ["trunk", "trunk_link", "primary", "primary_link"],
    color: "#f0a202",
    ancho: 3.4,
  },
  {
    id: "secundaria",
    nombre: "Vía secundaria y terciaria",
    tipos: ["secondary", "secondary_link", "tertiary", "tertiary_link"],
    color: "#ffd166",
    ancho: 2.4,
  },
  {
    id: "veredal",
    nombre: "Vía veredal / placa huella",
    tipos: ["unclassified", "residential", "living_street", "road"],
    color: "#f8f9fa",
    ancho: 1.8,
  },
  {
    id: "camino",
    nombre: "Camino y carrilaje rural (track)",
    tipos: ["track"],
    color: "#d4a373",
    ancho: 1.6,
  },
  {
    id: "sendero",
    nombre: "Sendero, herradura y escalinatas",
    tipos: ["path", "footway", "bridleway", "steps", "pedestrian"],
    color: "#8ac926",
    ancho: 1.2,
  },
  {
    id: "servicio",
    nombre: "Vía interna de predio (service)",
    tipos: ["service"],
    color: "#adb5bd",
    ancho: 0.9,
  },
];
