import type { ReactNode } from 'react'

interface Item { name?: string | number; value?: unknown; color?: string; payload?: Record<string, unknown>; dataKey?: string | number }

/** Tooltip card. `render` lets a chart build a rich body from the hovered datum. */
export function ChartTip({ active, payload, label, render, format }: {
  active?: boolean; payload?: Item[]; label?: string | number
  render?: (datum: Record<string, unknown>, items: Item[]) => ReactNode
  format?: (v: unknown, name: string) => string
}) {
  if (!active || !payload?.length) return null
  const datum = (payload[0].payload ?? {}) as Record<string, unknown>
  return (
    <div className="pointer-events-none max-w-[260px] rounded-xl border border-white/12 bg-[#101112]/95 px-3.5 py-2.5 text-[13px] shadow-2xl backdrop-blur">
      {render ? render(datum, payload) : (
        <>
          {label != null && <div className="mb-1.5 font-bold">{label}</div>}
          <ul className="space-y-1">
            {payload.map((p, i) => (
              <li key={i} className="flex items-center justify-between gap-4">
                <span className="flex items-center gap-1.5 text-muted"><span className="size-2 rounded-full" style={{ background: p.color }} />{String(p.name)}</span>
                <span className="num font-semibold">{format ? format(p.value, String(p.name)) : String(p.value)}</span>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  )
}

export function TipRow({ label, value }: { label: string; value: ReactNode }) {
  return <div className="flex items-center justify-between gap-4"><span className="text-muted">{label}</span><span className="num font-semibold">{value}</span></div>
}
