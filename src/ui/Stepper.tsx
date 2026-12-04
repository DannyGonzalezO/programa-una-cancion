interface Props {
  label: string
  value: number
  min: number
  max: number
  onChange: (v: number) => void
  labelMinus: string
  labelPlus: string
}

export function Stepper({ label, value, min, max, onChange, labelMinus, labelPlus }: Props) {
  return (
    <span className="stepper">
      {label}
      <button className="btn sq" aria-label={labelMinus} disabled={value <= min} onClick={() => onChange(Math.max(min, value - 1))}>−</button>
      <span className="sk step-val">{value}</span>
      <button className="btn sq" aria-label={labelPlus} disabled={value >= max} onClick={() => onChange(Math.min(max, value + 1))}>+</button>
    </span>
  )
}
