import { useEffect, useState } from 'react'
import { ROBOT_GIFS } from '../course/robot'

const ANIMS = ['idle', 'wave', 'blink', 'jump', 'think'] as const

/** Cambia de animación cada pocos segundos, sin repetir la anterior. */
function useAnim(every = 4500) {
  const [i, setI] = useState(0)
  useEffect(() => {
    const t = setInterval(() => setI((p) => {
      let n = Math.floor(Math.random() * ANIMS.length)
      if (n === p) n = (n + 1) % ANIMS.length
      return n
    }), every)
    return () => clearInterval(t)
  }, [every])
  return i
}

/** Elige un GIF según su peso, sin repetir el anterior. */
function useGif(every = 4500) {
  const [i, setI] = useState(() => pick(-1))
  useEffect(() => {
    if (ROBOT_GIFS.length === 0) return
    const t = setInterval(() => setI((p) => pick(p)), every)
    return () => clearInterval(t)
  }, [every])
  return i
}

function pick(prev: number) {
  const opts = ROBOT_GIFS.map((g, k) => ({ k, w: k === prev ? 0 : g.peso }))
  let r = Math.random() * opts.reduce((a, o) => a + o.w, 0)
  for (const o of opts) { r -= o.w; if (r < 0 && o.w > 0) return o.k }
  return 0
}

export function Robot({ size = 96, gif }: { size?: number; gif?: string }) {
  const i = useAnim()
  const g = useGif()
  if (gif || ROBOT_GIFS.length > 0) {
    const src = gif || (ROBOT_GIFS[g]?.archivo ?? ROBOT_GIFS[0].archivo)
    return <img className="bot-img" src={`${import.meta.env.BASE_URL}robot/${src}`} height={Math.round(size * 1.5)} alt="" />
  }
  return (
    <svg className={`bot bot-${ANIMS[i]}`} width={size} height={size * 1.2} viewBox="0 0 100 120" aria-hidden="true">
      <g className="bot-all">
        <line className="bot-ant" x1="50" y1="14" x2="50" y2="26" stroke="#282733" strokeWidth="3" />
        <circle className="bot-bulb" cx="50" cy="11" r="6" fill="#FF6A92" stroke="#282733" strokeWidth="3" />
        <rect x="22" y="26" width="56" height="42" rx="8" fill="#DCDEE2" stroke="#282733" strokeWidth="3" />
        <rect x="29" y="33" width="42" height="28" rx="4" fill="#282733" />
        <g className="bot-eyes" fill="#00B76C">
          <rect x="35" y="42" width="8" height="10" rx="2" />
          <rect x="57" y="42" width="8" height="10" rx="2" />
        </g>
        <rect x="41" y="55" width="18" height="3" rx="1.5" fill="#FFB600" />
        <rect x="28" y="72" width="44" height="30" rx="6" fill="#FF6A92" stroke="#282733" strokeWidth="3" />
        <rect x="42" y="80" width="16" height="12" rx="2" fill="#FFB600" stroke="#282733" strokeWidth="2" />
        <rect className="bot-arm-l" x="14" y="74" width="12" height="22" rx="5" fill="#DCDEE2" stroke="#282733" strokeWidth="3" />
        <g className="bot-arm-r">
          <rect x="74" y="74" width="12" height="22" rx="5" fill="#DCDEE2" stroke="#282733" strokeWidth="3" />
        </g>
        <rect x="34" y="104" width="12" height="9" rx="3" fill="#353445" />
        <rect x="54" y="104" width="12" height="9" rx="3" fill="#353445" />
      </g>
    </svg>
  )
}
