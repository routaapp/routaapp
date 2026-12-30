// Datos de ejemplo mientras no haya experiencias reales en la base de datos.
export const COUNTRIES = [
  { name: "República Dominicana", flag: "🇩🇴" },
  { name: "Colombia", flag: "🇨🇴" },
  { name: "México", flag: "🇲🇽" },
  { name: "Perú", flag: "🇵🇪" },
  { name: "Argentina", flag: "🇦🇷" },
  { name: "Costa Rica", flag: "🇨🇷" },
];

type Row = [string, string, string, number, string, string, number, string];

// [país, título, lugar, precio, categoría, emoji, horas, palabras de búsqueda]
const ROWS: Row[] = [
  ["República Dominicana", "Excursión a Los Haitises", "Samaná", 65, "naturaleza", "🌿", 8, "rio manglar cueva bahia"],
  ["República Dominicana", "Tour gastronómico Zona Colonial", "Santo Domingo", 45, "gastronomia", "🍽️", 3, "zona colonial comida historia"],
  ["República Dominicana", "Snorkel en Isla Catalina", "La Romana", 55, "playa", "🤿", 6, "playa isla mar"],
  ["República Dominicana", "Surf en Cabarete", "Cabarete", 80, "playa", "🏄", 4, "playa olas"],
  ["República Dominicana", "Senderismo Pico Duarte", "Jarabacoa", 120, "aventura", "🏔️", 48, "montaña rio"],
  ["República Dominicana", "Cataratas El Limón a caballo", "Las Terrenas", 50, "naturaleza", "🐴", 4, "rio cascada"],
  ["República Dominicana", "Noche de bachata en vivo", "Santiago", 35, "noche", "💃", 3, "musica baile"],
  ["República Dominicana", "Degustación de ron artesanal", "Santo Domingo", 40, "cultural", "🥃", 2, "zona colonial"],
  ["Colombia", "Ciudad amurallada al atardecer", "Cartagena", 40, "cultural", "🏛️", 3, "zona colonial centro historico"],
  ["Colombia", "Islas del Rosario en lancha", "Cartagena", 70, "playa", "🏝️", 8, "playa isla mar"],
  ["Colombia", "Finca cafetera", "Eje Cafetero", 50, "naturaleza", "☕", 6, "cafe montaña rio"],
  ["México", "Cenotes de Yucatán", "Yucatán", 60, "naturaleza", "💧", 7, "rio agua cueva nadar"],
  ["México", "Mercados y tacos", "CDMX", 35, "gastronomia", "🌮", 4, "comida centro historico"],
  ["México", "Playa y snorkel en Los Cabos", "Los Cabos", 75, "playa", "🐠", 5, "playa mar"],
  ["Perú", "Camino a Machu Picchu", "Cusco", 150, "aventura", "⛰️", 48, "montaña ruinas senderismo"],
  ["Perú", "Ruta del ceviche", "Lima", 45, "gastronomia", "🐟", 3, "comida mar"],
  ["Perú", "Navegación por el Amazonas", "Iquitos", 110, "naturaleza", "🛶", 24, "rio selva"],
  ["Argentina", "Glaciar Perito Moreno", "Patagonia", 130, "aventura", "🧊", 10, "hielo montaña"],
  ["Argentina", "Bodegas y Malbec", "Mendoza", 65, "gastronomia", "🍷", 6, "vino"],
  ["Argentina", "San Telmo a pie", "Buenos Aires", 25, "cultural", "💃", 3, "centro historico tango"],
  ["Costa Rica", "Volcán Arenal y aguas termales", "Arenal", 85, "naturaleza", "🌋", 8, "volcan rio termas"],
  ["Costa Rica", "Rafting en el Pacuare", "Turrialba", 95, "playa", "🚣", 7, "rio selva"],
  ["Costa Rica", "Playas de Manuel Antonio", "Manuel Antonio", 55, "playa", "🏖️", 5, "playa selva"],
];

// Fotos de relleno de Wikimedia Commons: cambiarlas por las de cada proveedor antes de publicar
const PHOTOS: Record<string, string> = {
  "Excursión a Los Haitises": "/mock/los-haitises-park.jpg",
  "Tour gastronómico Zona Colonial": "/mock/aerial-view-ciudad-colonial-santo-doming.jpg",
  "Snorkel en Isla Catalina": "/mock/saona-beach-60473824.jpg",
  "Surf en Cabarete": "/mock/cabarete-sosua-dominican-republic-people.jpg",
  "Senderismo Pico Duarte": "/mock/hispaniolanpineforest.jpg",
  "Noche de bachata en vivo": "/mock/bachata-wiki.jpg",
  "Degustación de ron artesanal": "/mock/a-glass-of-rum.jpg",
  "Ciudad amurallada al atardecer": "/mock/museo-naval-del-caribe.jpg",
  "Islas del Rosario en lancha": "/mock/karibiska-havet-i-colombia.jpg",
  "Finca cafetera": "/mock/valle-del-cocora-general-view.jpg",
  "Cenotes de Yucatán": "/mock/cenote-2.jpg",
  "Mercados y tacos": "/mock/001-tacos-de-carnitas-carne-asada-y-al-p.jpg",
  "Playa y snorkel en Los Cabos": "/mock/collage-cabo-san-lucas.jpg",
  "Camino a Machu Picchu": "/mock/machu-picchu-2023-012.jpg",
  "Ruta del ceviche": "/mock/cebiche-de-corvina.jpg",
  "Navegación por el Amazonas": "/mock/plaza-de-armas-en-iquitos.jpg",
  "Glaciar Perito Moreno": "/mock/perito-moreno-glacier-2023.jpg",
  "Bodegas y Malbec": "/mock/malbec-grapes.jpg",
  "San Telmo a pie": "/mock/san-telmo-montage.jpg",
  "Volcán Arenal y aguas termales": "/mock/arenal-volcano-70785p-cropped.jpg",
  "Rafting en el Pacuare": "/mock/pacuare-river.jpg",
  "Playas de Manuel Antonio": "/mock/manuel-antonio-06-april-2005.jpg"
};

// [hora, lugar de salida] de ejemplo
const DEPARTURES: Record<string, [string, string]> = {
  "Excursión a Los Haitises": ["7:00 a. m.", "Muelle de Samaná"],
  "Tour gastronómico Zona Colonial": ["5:00 p. m.", "Parque Colón"],
  "Snorkel en Isla Catalina": ["8:30 a. m.", "Marina de La Romana"],
  "Surf en Cabarete": ["9:00 a. m.", "Playa de Cabarete"],
  "Senderismo Pico Duarte": ["6:00 a. m.", "La Ciénaga, Jarabacoa"],
  "Cataratas El Limón a caballo": ["8:00 a. m.", "Parque El Limón"],
  "Noche de bachata en vivo": ["8:00 p. m.", "Monumento de Santiago"],
  "Degustación de ron artesanal": ["4:00 p. m.", "Calle El Conde"],
  "Ciudad amurallada al atardecer": ["4:30 p. m.", "Torre del Reloj"],
  "Islas del Rosario en lancha": ["8:00 a. m.", "Muelle La Bodeguita"],
  "Finca cafetera": ["9:00 a. m.", "Plaza de Salento"],
  "Cenotes de Yucatán": ["8:00 a. m.", "Centro de Valladolid"],
  "Mercados y tacos": ["11:00 a. m.", "Zócalo"],
  "Playa y snorkel en Los Cabos": ["9:30 a. m.", "Marina de Cabo San Lucas"],
  "Camino a Machu Picchu": ["5:00 a. m.", "Plaza de Armas de Cusco"],
  "Ruta del ceviche": ["12:00 m.", "Parque Kennedy"],
  "Navegación por el Amazonas": ["7:00 a. m.", "Puerto de Iquitos"],
  "Glaciar Perito Moreno": ["8:00 a. m.", "Centro de El Calafate"],
  "Bodegas y Malbec": ["10:00 a. m.", "Plaza Independencia"],
  "San Telmo a pie": ["10:30 a. m.", "Plaza Dorrego"],
  "Volcán Arenal y aguas termales": ["8:00 a. m.", "Parque de La Fortuna"],
  "Rafting en el Pacuare": ["6:30 a. m.", "Centro de Turrialba"],
  "Playas de Manuel Antonio": ["8:30 a. m.", "Entrada del parque"],
};

// Segundo punto de recogida de ejemplo (solo algunas)
export const EXTRA_POINTS: Record<string, [string, string]> = {
  "Excursión a Los Haitises": ["6:30 a. m.", "Parque central de Samaná"],
  "Snorkel en Isla Catalina": ["8:00 a. m.", "Parque central de La Romana"],
  "Senderismo Pico Duarte": ["5:30 a. m.", "Parque central de Jarabacoa"],
};

// [lugares libres, cupo total] de ejemplo, en el mismo orden que ROWS
const SPOTS: [number, number][] = [
  [14, 20], [9, 12], [3, 25], [6, 8], [10, 15], [2, 10], [40, 60], [12, 12],
  [18, 25], [7, 30], [5, 10], [11, 15], [4, 12], [16, 20],
  [3, 15], [8, 10], [22, 40], [13, 30], [6, 20], [15, 15], [9, 20], [2, 12], [17, 25],
];

// Paradas de ejemplo de cada excursión
const STOPS: Record<string, string[]> = {
  "Excursión a Los Haitises": ["Bahía de Samaná", "Manglares", "Cayo de los Pájaros", "Cueva de la Arena", "Cueva de la Línea"],
  "Tour gastronómico Zona Colonial": ["Parque Colón", "Calle Las Damas", "Mercado artesanal", "Calle El Conde", "Plaza España"],
  "Snorkel en Isla Catalina": ["Marina de La Romana", "Arrecife El Muro", "El Acuario", "Playa de Isla Catalina"],
  "Surf en Cabarete": ["Escuela de surf", "Playa Encuentro", "Bahía de Cabarete"],
  "Senderismo Pico Duarte": ["La Ciénaga", "Los Tablones", "La Compartición", "Valle de Lilís", "Cima del Pico Duarte"],
};

// Lo que incluye cada día en las excursiones de más de un día (ejemplo)
export const DAY_PLAN = [
  ["Desayuno", "Almuerzo", "Cena", "Hospedaje"],
  ["Desayuno", "Almuerzo", "Refrigerio de regreso"],
];

export function stopsFor(title: string, location: string) {
  return STOPS[title] ?? [`Punto de encuentro en ${location}`, "Recorrido principal", "Parada para fotos", "Tiempo libre"];
}

export const MOCK_EXPERIENCES = ROWS.map(([country, title, location, price, category, emoji, duration, tags], i) => ({
  id: `mock-${i + 1}`, country, title, location, price, category, emoji, duration, tags,
  imageUrl: PHOTOS[title],
  departureTime: DEPARTURES[title]?.[0],
  departurePoint: DEPARTURES[title]?.[1],
  // Cupos y días de salida de ejemplo (0 = domingo)
  spotsLeft: SPOTS[i][0],
  capacity: SPOTS[i][1],
  days: i % 2 ? [0, 5, 6] : [0, 1, 2, 3, 4, 5, 6],
}));

// Días del mes sin salida, de ejemplo, para ver fechas no disponibles en el calendario
const BLOCKED = [3, 8, 9, 15, 16, 22, 27];
export const hasDeparture = (days: number[], d: Date) => days.includes(d.getUTCDay()) && !BLOCKED.includes(d.getUTCDate());

// Día de la primera salida desde `from` (AAAA-MM-DD), ej. "mar, 29 dic"
export function departureDay(days: number[], from: string, locale = "es-DO") {
  for (let i = 0; i < 31; i++) {
    const d = new Date(`${from}T12:00:00Z`);
    d.setUTCDate(d.getUTCDate() + i);
    if (hasDeparture(days, d)) {
      return d.toLocaleDateString(locale, { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });
    }
  }
}
