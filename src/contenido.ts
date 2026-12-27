export interface Parada { id: string; nombre: string; texto: string; dato: string; pie: string }
export const PARADAS: Parada[] = [
  { id: 'mesa', nombre: 'Mesa de los Santos', texto: 'El vuelo empieza arriba, donde la meseta se corta de golpe. Un paso más y el suelo está cientos de metros abajo.', dato: '227 km', pie: 'de cañón, con cerca de 2.000 m de profundidad' },
  { id: 'panachi', nombre: 'Panachi', texto: 'El teleférico baja hasta el río y vuelve a subir por la pared de enfrente. Son tres estaciones y un solo abismo.', dato: '6,3 km', pie: 'de cable entre la Mesa, el río y el parque' },
  { id: 'pescadero', nombre: 'Pescadero', texto: 'Aquí el cañón se mira desde abajo. El aire se calienta, las paredes se cierran y el río marca el camino.', dato: '540 m', pie: 'sobre el nivel del mar, en el puente' },
  { id: 'cepita', nombre: 'Cepitá', texto: 'Un pueblo pequeño al fondo de la montaña. Cuando el sol se esconde detrás del filo, se prenden las primeras luces.', dato: '664 m', pie: 'sobre el nivel del mar, junto al río' },
]
