/** Lugares desde donde se puede mirar en primera persona. */
export type Desde = 'cabina' | 'parapente' | 'puente' | 'balcon'
/** Cuánto se puede girar en cada uno, en radianes: hacia los lados, arriba y abajo. */
export const GIRO: Record<Desde, [lados: number, arriba: number, abajo: number]> = { cabina: [1.9, 0.7, 0.8], parapente: [Infinity, 1.1, 1.1], puente: [Infinity, 1, 1], balcon: [1.25, 0.6, 0.7] }

export interface Parada { id: string; nombre: string; texto: string; dato: string; pie: string; mirador: Desde }
export const PARADAS: Parada[] = [
  { id: 'mesa', nombre: 'Mesa de los Santos', texto: 'El vuelo empieza arriba, donde la meseta se corta de golpe. Un paso más y el suelo está cientos de metros abajo.', dato: '227 km', pie: 'de cañón, con cerca de 2.000 m de profundidad', mirador: 'parapente' },
  { id: 'panachi', nombre: 'Panachi', texto: 'El teleférico baja hasta el río y vuelve a subir por la pared de enfrente. Son tres estaciones y un solo abismo.', dato: '6,3 km', pie: 'de cable entre la Mesa, el río y el parque', mirador: 'cabina' },
  { id: 'pescadero', nombre: 'Pescadero', texto: 'Aquí el cañón se mira desde abajo. El aire se calienta, las paredes se cierran y el río marca el camino.', dato: '540 m', pie: 'sobre el nivel del mar, en el puente', mirador: 'puente' },
  { id: 'cepita', nombre: 'Cepitá', texto: 'Un pueblo pequeño al fondo de la montaña. Cuando el sol se esconde detrás del filo, se prenden las primeras luces.', dato: '664 m', pie: 'sobre el nivel del mar, junto al río', mirador: 'balcon' },
]
/** Botones de cada vista en primera persona. */
export const MIRADORES: Record<Desde, { entra: string; sale: string; pista?: string }> = {
  parapente: { entra: 'Volar en parapente', sale: 'Terminar el vuelo', pista: 'Arrastra para mirar alrededor. Arriba está tu vela' },
  cabina: { entra: 'Subir a la cabina', sale: 'Bajar de la cabina' },
  puente: { entra: 'Pararse en el puente', sale: 'Salir del puente' },
  balcon: { entra: 'Asomarse al balcón', sale: 'Salir del balcón' },
}
