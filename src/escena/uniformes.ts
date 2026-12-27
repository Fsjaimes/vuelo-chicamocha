import * as T from 'three'
import type { Relieve } from './relieve'
import { V } from './util'

/** Uniformes compartidos: un solo objeto que leen todos los materiales. */
export function creaUniformes(r: Relieve) {
  const c = () => ({ value: new T.Color() })
  return {
    uAlt: { value: r.texAltura as T.Texture }, uNor: { value: r.texNormal as T.Texture }, uLuz: { value: r.texLuz }, uDet: { value: r.texDetalle },
    uHue: { value: null as T.Texture | null }, uEstr: { value: null as T.Texture | null },
    uDim: { value: new T.Vector2(r.ancho, r.fondo) },
    uSol: { value: V(1, 0.2, 0) }, uSolReal: { value: V(1, 0.2, 0) }, uSolC: c(), uCenit: c(), uHor: c(), uAmb: c(), uBrillo: c(),
    uNiebla: { value: 0.01 }, uBruma: { value: 0 }, uNoche: { value: 0 }, uT: { value: 0 },
    uVista: { value: 0 }, uRev: { value: 0 }, uRevC: { value: new T.Vector2() }, uAmanece: { value: 0 },
    uSM: { value: null as T.Texture | null }, uSMm: { value: new T.Matrix4() }, uSMon: { value: 0 },
  }
}
export type Uniformes = ReturnType<typeof creaUniformes>
