import { useId } from 'react'

/** Two stacked native range inputs: keyboard accessible and works on touch. */
export function RangeSlider({ label, min, max, value, onChange }: { label: string; min: number; max: number; value: [number, number]; onChange: (v: [number, number]) => void }) {
  const id = useId()
  const span = Math.max(1, max - min)
  const left = ((value[0] - min) / span) * 100
  const right = ((value[1] - min) / span) * 100
  const thumb = '[&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:size-4 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-brand [&::-webkit-slider-thumb]:ring-4 [&::-webkit-slider-thumb]:ring-brand/25 [&::-moz-range-thumb]:pointer-events-auto [&::-moz-range-thumb]:size-4 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-brand'
  return (
    <div className="rounded-xl border border-white/10 bg-white/5 px-3 pb-2.5 pt-2">
      <div className="flex items-center justify-between text-sm">
        <span className="text-muted">{label}</span>
        <span className="num font-semibold">{value[0]} to {value[1]}</span>
      </div>
      <div className="relative mt-2 h-5">
        <div className="absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 rounded-full bg-white/12" />
        <div className="absolute top-1/2 h-1 -translate-y-1/2 rounded-full bg-brand" style={{ left: `${left}%`, right: `${100 - right}%` }} />
        <input id={`${id}-min`} aria-label={`${label} from`} type="range" min={min} max={max} value={value[0]} onChange={(e) => onChange([Math.min(Number(e.target.value), value[1]), value[1]])} className={`pointer-events-none absolute inset-0 w-full appearance-none bg-transparent ${thumb}`} />
        <input id={`${id}-max`} aria-label={`${label} to`} type="range" min={min} max={max} value={value[1]} onChange={(e) => onChange([value[0], Math.max(Number(e.target.value), value[0])])} className={`pointer-events-none absolute inset-0 w-full appearance-none bg-transparent ${thumb}`} />
      </div>
    </div>
  )
}
