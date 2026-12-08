import type { ReactNode } from 'react'
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { ANIM, AXIS, AXIS_LINE, BRAND, GRID } from './theme'
import { ChartTip } from './ChartTip'

type Datum = { name: string; value: number; [k: string]: unknown }

const clip = (s: string, n: number) => (s.length > n ? `${s.slice(0, n - 1)}…` : s)

/** Horizontal ranked bars. Click a bar to drill down. */
export function HBar({ data, format, color = BRAND, onBarClick, render, yWidth = 120, selected, label = 'Value' }: {
  data: Datum[]; format: (n: number) => string; color?: string | ((d: Datum) => string)
  onBarClick?: (d: Datum) => void; render?: (d: Record<string, unknown>) => ReactNode; yWidth?: number; selected?: string | null; label?: string
}) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} layout="vertical" margin={{ top: 4, right: 24, bottom: 0, left: 0 }} barCategoryGap={6}>
        <CartesianGrid horizontal={false} stroke={GRID} />
        <XAxis type="number" tick={AXIS} axisLine={AXIS_LINE} tickLine={false} tickFormatter={(v) => format(Number(v))} />
        <YAxis type="category" dataKey="name" width={yWidth} tick={AXIS} axisLine={false} tickLine={false} interval={0} tickFormatter={(v) => clip(String(v), Math.floor(yWidth / 7))} />
        <Tooltip cursor={{ fill: 'rgba(255,255,255,0.05)' }} content={<ChartTip render={render} format={(v) => format(Number(v))} />} />
        <Bar dataKey="value" name={label} radius={[0, 4, 4, 0]} maxBarSize={20} onClick={onBarClick ? (d: any) => onBarClick((d?.payload ?? d) as Datum) : undefined} cursor={onBarClick ? 'pointer' : undefined} {...ANIM}>
          {data.map((d) => {
            const base = typeof color === 'function' ? color(d) : color
            return <Cell key={d.name} fill={base} fillOpacity={selected && selected !== d.name ? 0.4 : 1} />
          })}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
}

export interface Series { key: string; name: string; color: string }

/** Vertical columns, optionally stacked. Labels angle automatically when every category is shown, so they never overlap on narrow screens. */
export function ColumnChart({ data, xKey, series, stacked, format, render, xFormat, yDomain, xInterval }: {
  data: Record<string, unknown>[]; xKey: string; series: Series[]; stacked?: boolean; format: (n: number) => string
  render?: (d: Record<string, unknown>) => ReactNode; xFormat?: (v: string) => string; yDomain?: [number, number]; xInterval?: number | 'preserveStartEnd'
}) {
  const angled = xInterval === 0 && data.length > 4
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} margin={{ top: 8, right: 8, bottom: angled ? 46 : 0, left: 0 }}>
        <CartesianGrid vertical={false} stroke={GRID} />
        <XAxis
          dataKey={xKey}
          tick={angled ? { ...AXIS, fontSize: 11 } : AXIS}
          axisLine={AXIS_LINE}
          tickLine={false}
          tickFormatter={xFormat}
          interval={xInterval ?? 'preserveStartEnd'}
          angle={angled ? -40 : 0}
          textAnchor={angled ? 'end' : 'middle'}
          height={angled ? 56 : 30}
        />
        <YAxis tick={AXIS} axisLine={false} tickLine={false} width={52} tickFormatter={(v) => format(Number(v))} domain={yDomain} />
        <Tooltip cursor={{ fill: 'rgba(255,255,255,0.05)' }} content={<ChartTip render={render} format={(v) => format(Number(v))} />} />
        {series.map((s, i) => (
          <Bar key={s.key} dataKey={s.key} name={s.name} fill={s.color} stackId={stacked ? 'a' : undefined} radius={stacked ? (i === series.length - 1 ? [4, 4, 0, 0] : 0) : [4, 4, 0, 0]} maxBarSize={44} stroke={stacked ? '#131415' : undefined} strokeWidth={stacked ? 2 : 0} {...ANIM} />
        ))}
      </BarChart>
    </ResponsiveContainer>
  )
}

import { Scatter, ScatterChart, ZAxis } from 'recharts'

export function ScatterPlot({ data, xLabel, yLabel, xFormat, yFormat, xScale = 'linear', yScale = 'linear', color = BRAND, render, onPointClick, xDomain, yDomain }: {
  data: { x: number; y: number; name: string; [k: string]: unknown }[]; xLabel: string; yLabel: string
  xFormat: (n: number) => string; yFormat: (n: number) => string; xScale?: 'linear' | 'sqrt'; yScale?: 'linear' | 'sqrt'; color?: string
  render?: (d: Record<string, unknown>) => ReactNode; onPointClick?: (d: { name: string; id?: string }) => void
  xDomain?: [number | 'auto', number | 'auto']; yDomain?: [number | 'auto', number | 'auto']
}) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <ScatterChart margin={{ top: 8, right: 16, bottom: 22, left: 4 }}>
        <CartesianGrid stroke={GRID} />
        <XAxis type="number" dataKey="x" name={xLabel} scale={xScale} domain={xDomain ?? ['auto', 'auto']} tick={AXIS} axisLine={AXIS_LINE} tickLine={false} tickFormatter={(v) => xFormat(Number(v))} label={{ value: xLabel, position: 'insideBottom', offset: -12, fill: '#9ba4a0', fontSize: 12 }} />
        <YAxis type="number" dataKey="y" name={yLabel} scale={yScale} domain={yDomain ?? ['auto', 'auto']} width={56} tick={AXIS} axisLine={false} tickLine={false} tickFormatter={(v) => yFormat(Number(v))} />
        <ZAxis range={[46, 46]} />
        <Tooltip cursor={{ strokeDasharray: '3 3', stroke: 'rgba(255,255,255,0.25)' }} content={<ChartTip render={render} />} />
        <Scatter data={data} fill={color} fillOpacity={0.72} stroke="#131415" strokeWidth={1} cursor={onPointClick ? 'pointer' : undefined} onClick={onPointClick ? (d: any) => onPointClick((d?.payload ?? d) as { name: string; id?: string }) : undefined} {...ANIM} />
      </ScatterChart>
    </ResponsiveContainer>
  )
}
