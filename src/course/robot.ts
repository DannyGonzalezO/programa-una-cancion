/**
 * Animaciones del robot. Si hay GIFs, ponlos en public/robot/ y agrega aquí sus nombres
 * (por ejemplo ['saludo.gif', 'pensando.gif']): el robot irá cambiando entre ellos.
 * Si la lista está vacía se usa el robot dibujado por defecto.
 */
export interface RobotGif { archivo: string; peso: number } // peso: probabilidad relativa de salir

/** Imágenes que pueden acompañar al robot en un paso (se eligen desde el editor del guion). */
export const ACOMPANANTES: { archivo: string; nombre: string }[] = [{ archivo: 'bingo.gif', nombre: 'Bingo, el gato baterista' }]
/** Nombres legibles de los GIF del robot, para el editor del guion. */
export const NOMBRES_GIF: Record<string, string> = { 'mirando.gif': 'Bot Lennon mirando', 'cabeza.gif': 'Bot Lennon girando la cabeza', 'caminando.gif': 'Bot Lennon caminando', 'boombox.gif': 'Bot Lennon con su boombox' }

export const ROBOT_GIFS: RobotGif[] = [
  { archivo: 'mirando.gif', peso: 3 }, // el de los ojos
  { archivo: 'cabeza.gif', peso: 3 },
  { archivo: 'caminando.gif', peso: 3 },
  { archivo: 'boombox.gif', peso: 3 },
]
