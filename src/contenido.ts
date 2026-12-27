/** Lugares desde donde se puede mirar en primera persona. */
export type Desde = 'cabina' | 'parapente' | 'mirador' | 'puente' | 'balcon'
/** Cuánto se puede girar en cada uno, en radianes: hacia los lados, arriba y abajo. */
export const GIRO: Record<Desde, [lados: number, arriba: number, abajo: number]> = { cabina: [1.9, 0.7, 0.8], parapente: [Infinity, 1.1, 1.1], mirador: [Infinity, 1, 1], puente: [Infinity, 1, 1], balcon: [1.25, 0.6, 0.7] }

export interface Parada { id: string; nombre: string; /** nombre corto para la barra de paradas */ corto?: string; texto: string; dato: string; pie: string; mirador: Desde }
export const PARADAS: Parada[] = [
  { id: 'mesa', nombre: 'Mesa de los Santos', texto: 'Arriba se cultiva café a la sombra y se escala en roca. Y donde la meseta se corta de golpe, la gente se lanza a volar.', dato: '2.000 m', pie: 'de profundidad alcanza el cañón: unas seis torres Eiffel, una sobre otra', mirador: 'parapente' },
  { id: 'teleferico', nombre: 'Teleférico', texto: 'Te subes en la Mesa, bajas hasta el río y trepas por la pared de enfrente. Cruzas el cañón completo sin dar un solo paso.', dato: '6,3 km', pie: 'de cable entre la Mesa de los Santos, el río y el parque', mirador: 'cabina' },
  { id: 'parque', nombre: 'Parque Nacional del Chicamocha', corto: 'Parque Nacional', texto: 'Una hoja de tabaco gigante se levanta sobre el abismo, cargada de figuras de bronce. Es el Monumento a la Santandereanidad, en honor a los comuneros de 1781.', dato: '264 ha', pie: 'de miradores, museo, cable vuelo y acuaparque, a 54 km de Bucaramanga', mirador: 'mirador' },
  { id: 'pescadero', nombre: 'Pescadero', texto: 'Aquí el cañón se mira desde abajo. El aire se calienta, las paredes se cierran y las ceibas barrigonas se asoman al río.', dato: '32 °C', pie: 'puede marcar el termómetro en el cañón. En las horas frescas baja hasta 11', mirador: 'puente' },
  { id: 'cepita', nombre: 'Cepitá', texto: 'Calles de piedra, casas de tapia pisada y montaña por todos lados. Cuando el sol se esconde detrás del filo, se prenden las primeras luces.', dato: '2.000', pie: 'habitantes, más o menos, en uno de los pueblos más tranquilos de Santander', mirador: 'balcon' },
]
/** Número de la última parada, donde se explora libre. */
export const EXPLORAR = PARADAS.length + 1
/** Botones de cada vista en primera persona. */
export const MIRADORES: Record<Desde, { entra: string; sale: string; pista?: string }> = {
  parapente: { entra: 'Volar en parapente', sale: 'Terminar el vuelo', pista: 'Arrastra para mirar alrededor. Arriba está tu vela' },
  cabina: { entra: 'Subir a la cabina', sale: 'Bajar de la cabina' },
  mirador: { entra: 'Subir al mirador 360°', sale: 'Bajar del mirador', pista: 'Arrastra para dar la vuelta completa' },
  puente: { entra: 'Pararse en el puente', sale: 'Salir del puente' },
  balcon: { entra: 'Asomarse al balcón', sale: 'Salir del balcón' },
}

/** Sección final: un descenso por las capas del cañón. Cada dato tiene su fuente en FUENTES. */
export interface Capa { id: string; donde: string; titulo: string; texto: string }
export const CAPAS: Capa[] = [
  { id: 'mesa', donde: 'En el borde, a 1.569 m', titulo: 'Una pared con cerca de 200 rutas', texto: 'En La Mojarra, en la Mesa de los Santos, se escala sobre arenisca con el cañón a la espalda. Hay rutas para quien empieza y para quien ya vive colgado de la roca.' },
  { id: 'aire', donde: 'En el aire', titulo: '291 especies de aves', texto: 'Siete solo viven en Colombia. Dos son las joyas del cañón: el cucarachero de Nicéforo y el colibrí ventricastaño, dos aves amenazadas.' },
  { id: 'ladera', donde: 'En la ladera', titulo: 'Un árbol que no crece en ningún otro lugar del mundo', texto: 'La ceiba barrigona solo existe en estos cañones de Santander. Florece entre finales de diciembre y comienzos de enero, con pétalos que pasan de blancos a rosados. Está en peligro: las cabras se comen los brotes.' },
  { id: 'cuevas', donde: 'En las cuevas', titulo: 'Más de 15 mil dibujos de los guanes', texto: 'Los dejaron en 25 cuevas de la región, donde vivieron hasta el siglo XVII. También nos heredaron un antojo: las hormigas culonas tostadas con sal, que salen con las primeras lluvias del año.' },
  { id: 'roca', donde: 'En la roca', titulo: 'Rocas de hasta 1.200 millones de años', texto: 'Son mucho más viejas que los dinosaurios. El cañón es un recién llegado: se demoró unos 30 millones de años en tomar esta forma.' },
  { id: 'fondo', donde: 'A 150 km bajo tierra', titulo: 'Aquí tiembla unas 30 veces al día', texto: 'Debajo de Los Santos está el nido sísmico de Bucaramanga, con cerca del 45 % de los sismos de Colombia. La mayoría son pequeños y muy profundos, así que casi no se notan.' },
]
/** Planes para el viaje. parada: a cuál del vuelo lleva el botón. */
export const PLANES = [
  { imagen: 'parque', parada: 3, boton: 'Ver el parque en 3D', titulo: 'Pasar el día en el Parque Nacional del Chicamocha', texto: 'Le dicen Panachi y es la gran parada del cañón. Sube en chiva al mirador 360°, conoce el Museo Guane, lánzate por el cable vuelo o refréscate en el acuaparque.' },
  { imagen: 'parapente', parada: 1, boton: 'Ver la Mesa en 3D', titulo: 'Volar en parapente', texto: 'Un vuelo con instructor dura unos 20 minutos, si el clima ayuda. Se ven la Mesa, Cepitá, Aratoca y Jordán.' },
  { imagen: 'teleferico', parada: 2, boton: 'Ver el teleférico en 3D', titulo: 'Cruzar en teleférico', texto: 'Sale de la Mesa, para junto al río y termina en el parque. Son tres estaciones y el cañón entero bajo tus pies.' },
  { imagen: 'rio', parada: 4, boton: 'Ver el río en 3D', titulo: 'Caminar hasta el río', texto: 'Un camino real une Los Santos con Jordán, al fondo del cañón, en unas dos horas. Sal temprano y lleva agua, que el calor aprieta.' },
  { imagen: 'cepita', parada: 5, boton: 'Ver Cepitá en 3D', titulo: 'Quedarse en Cepitá', texto: 'Queda a unos 66 km de Bucaramanga, casi dos horas en carro. Se va a caminar entre ceibas y a no hacer nada.' },
]
export const SABORES = [
  ['Mute', 'Sopa espesa de maíz pelado, carnes, callo y granos. En Bucaramanga no falta.'],
  ['Cabro con pepitoria', 'Asado o guisado, con un arroz oscuro y yuca. Es plato de celebración.'],
  ['Hormigas culonas', 'Tostadas y con sal. Se cosechan al empezar las lluvias, sobre todo en abril y mayo.'],
  ['Bocadillo veleño', 'Guayaba y azúcar envueltas en hoja de bijao. Viene de Vélez y tiene denominación de origen.'],
]
export const FUENTES: [tema: string, medio: string, url: string][] = [
  ['Patrimonio geológico', 'Vanguardia, noviembre de 2026', 'https://www.vanguardia.com/santander/2026/11/06/el-canon-del-chicamocha-es-reconocido-como-uno-de-los-100-sitios-geologicos-mas-importantes-del-mundo/'],
  ['Edad y profundidad', 'Vanguardia, mayo de 2026', 'https://www.vanguardia.com/santander/region/2026/05/26/canon-del-chicamocha-gigante-natural-que-maravilla-al-mundo-cientifico/'],
  ['Sismos', 'Servicio Geológico Colombiano', 'https://www2.sgc.gov.co/Noticias/Paginas/Que-es-el-Nido-Sismico-de-Bucaramanga.aspx'],
  ['Sismos por día', 'Vanguardia, agosto de 2026', 'https://www.vanguardia.com/area-metropolitana/2026/08/27/el-sgc-explico-por-que-tiembla-30-veces-al-dia-bajo-los-santos-santander/'],
  ['Aves', 'Biota Colombiana, 2020', 'https://doaj.org/article/b7f5f9d6d8e54b11b18d07157c6a8a02'],
  ['Ceiba barrigona', 'Mongabay, 2024', 'https://es.mongabay.com/2024/05/ceiba-barrigona-sobreviviente-en-canon-mas-profundo-colombia/'],
  ['Guanes, clima y Cepitá', 'Radio Nacional de Colombia, 2019', 'https://www.radionacional.co/cultura/recorrimos-las-raices-del-canon-del-chicamocha'],
  ['Hormigas culonas', 'Agronegocios, 2026', 'https://www.agronegocios.co/agricultura/santander-abre-la-temporada-de-hormigas-culonas-un-negocio-que-revive-cada-ano-4374723'],
  ['Escalada', 'Mountain Project', 'https://www.mountainproject.com/area/106555548/la-mojarra-canon-del-chicamocha'],
  ['Parque', 'Wikipedia', 'https://es.wikipedia.org/wiki/Parque_nacional_del_Chicamocha'],
  ['Monumento a la Santandereanidad', 'Santander Travel', 'https://www.santander.travel/planes-13-m/20-monumento-a-la-santandereanidad.htm'],
  ['Parque y teleférico', 'Colombia Travel', 'https://colombia.travel/es/socorro/conoce-el-parque-nacional-del-chicamocha'],
  ['Parapente, café y caminatas', 'Colombia Travel', 'https://colombia.travel/es/los-santos'],
  ['Camino real', 'Civitatis', 'https://www.civitatis.com/es/barichara/camino-real-chicamocha-teleferico-panachi/'],
  ['Distancia a Cepitá', 'Calcular Ruta', 'https://www.calcularruta.com/cepita-bucaramanga.html'],
  ['Pueblo de Cepitá', 'Infobae, 2025', 'https://www.infobae.com/colombia/2025/04/30/explore-un-pueblo-escondido-en-santander-que-deleita-a-sus-visitantes-con-cascadas-secretas-y-vistas-impresionantes/'],
  ['Cocina', 'Colombia.com', 'https://www.colombia.com/gastronomia/noticias/cuales-son-los-platos-mas-representativos-y-tradicionales-de-la-cocina-de-los-santanderes-593956'],
]
