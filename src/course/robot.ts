/**
 * Animaciones del robot. Si hay GIFs, ponlos en public/robot/ y agrega aquí sus nombres
 * (por ejemplo ['saludo.gif', 'pensando.gif']): el robot irá cambiando entre ellos.
 * Si la lista está vacía se usa el robot dibujado por defecto.
 */
export interface RobotGif { archivo: string; peso: number } // peso: probabilidad relativa de salir

export const ROBOT_GIFS: RobotGif[] = [
  { archivo: 'mirando.gif', peso: 0.5 }, // el de los ojos: sale poco
  { archivo: 'cabeza.gif', peso: 3 },
  { archivo: 'caminando.gif', peso: 3 },
  { archivo: 'boombox.gif', peso: 3 },
]
