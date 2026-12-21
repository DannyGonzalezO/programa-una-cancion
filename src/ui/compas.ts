import { createContext } from 'react'

/** Pulsos por compás del proyecto (el «4» de 4/4); el piano roll, el Arreglo y la grabación lo usan. */
export const CompasContext = createContext(4)
export const COMPASES = [2, 3, 4, 5, 6, 7]
