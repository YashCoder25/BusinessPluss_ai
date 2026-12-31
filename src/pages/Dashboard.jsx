import { useEffect, useState } from 'react'
import { Info, UploadCloud, X } from 'lucide-react'
import { Bar, BarChart, CartesianGrid, Cell, LabelList, Legend, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { getDatasetAnalytics, listDatasets } from '../api'

const COLORS = ['#c9582a', '#e0a030', '#3d8b7d', '#5b6fb5', '#a3558f', '#6f9e4c', '#8d8a85', '#c2453d']
const number = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 2 })
const format = ({ value, unit }) =>
  unit === 'text' ? value : `${unit === 'currency' ? '₹' : ''}${number.format(value)}${unit === 'percent' ? '%' : ''}`

const short = new Intl.NumberFormat('en-IN', { notation: 'compact', maximumFractionDigits: 1 })
const axisTitle = (value, extra) => ({ value, fontSize: 12, fill: 'var(--text-2)', ...extra })
const tick = { fontSize: 11, fill: 'var(--text-2)' }

function Chart({ type, data, x_label = 'Value', y_label = 'Count' }) {
  if (type === 'pie') {
    const total = data.reduce((sum, d) => sum + d.y, 0)
    return (
      <PieChart>
        <Pie data={data} dataKey="y" nameKey="x" outerRadius={80} label={({ percent }) => `${(percent * 100).toFixed(1)}%`}>
          {data.map((d, i) => <Cell key={d.x} fill={COLORS[i % COLORS.length]} />)}
        </Pie>
        <Tooltip formatter={(v) => number.format(v)} />
        <Legend formatter={(name) => `${name} (${short.format(data.find((d) => d.x === name)?.y ?? total)})`} />
      </PieChart>
    )
  }
  if (type === 'line') {
    return (
      <LineChart data={data} margin={{ top: 24, right: 32, left: 16, bottom: 20 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#8884" />
        <XAxis dataKey="x" tick={tick} label={axisTitle(x_label, { position: 'insideBottom', offset: -12 })} />
        <YAxis tick={tick} tickFormatter={short.format} label={axisTitle(y_label, { angle: -90, position: 'insideLeft' })} />
        <Tooltip formatter={(v) => number.format(v)} />
        <Line dataKey="y" name={y_label} stroke={COLORS[0]} strokeWidth={2}>
          {data.length <= 24 && <LabelList dataKey="y" position="top" formatter={short.format} fontSize={11} fill="var(--text)" />}
        </Line>
      </LineChart>
    )
  }
  return (
    <BarChart data={data} layout="vertical" margin={{ top: 4, right: 48, left: 8, bottom: 20 }}>
      <CartesianGrid strokeDasharray="3 3" stroke="#8884" />
      <XAxis type="number" tick={tick} tickFormatter={short.format} label={axisTitle(y_label, { position: 'insideBottom', offset: -12 })} />
      <YAxis type="category" dataKey="x" width={120} interval={0} tick={tick} />
      <Tooltip formatter={(v) => number.format(v)} />
      <Bar dataKey="y" name={y_label} fill={COLORS[0]}>
        <LabelList dataKey="y" position="right" formatter={short.format} fontSize={11} fill="var(--text)" />
      </Bar>
    </BarChart>
  )
}

export default function Dashboard({ token, initialId, notice, onDismiss, onUpload }) {
  const [datasets, setDatasets] = useState(null)
  const [selected, setSelected] = useState('')
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    listDatasets(token)
      .then((list) => {
        setDatasets(list)
        setSelected(list.find((d) => d.id === initialId)?.id ?? list[0]?.id ?? '')
      })
      .catch((e) => setError(e.message))
  }, [token, initialId])

  useEffect(() => {
    if (!selected) return
    let stale = false
    getDatasetAnalytics(selected, token)
      .then((r) => { if (!stale) { setResult(r); setError('') } })
      .catch((e) => { if (!stale) setError(e.message) })
    return () => { stale = true }
  }, [selected, token])

  const data = result?.dataset_id === selected ? result : null
  const loading = !error && (!datasets || (selected && !data))

  return (
    <div className="mx-auto max-w-6xl space-y-5 px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold tracking-tight text-ink">Dashboard</h1>
        {datasets?.length > 0 && (
          <select aria-label="Dataset" value={selected} onChange={(e) => { setError(''); setSelected(e.target.value) }} className="field max-w-full">
            {datasets.map((d) => (
              <option key={d.id} value={d.id}>{d.source_file} · {d.row_count} rows · {new Date(d.created_at).toLocaleString()}</option>
            ))}
          </select>
        )}
      </div>

      {notice.length > 0 && (
        <div role="status" className="card fixed bottom-4 right-4 z-40 flex max-w-sm gap-3 p-4 text-sm text-ink">
          <p className="flex-1">{notice.join(' ')}</p>
          <button type="button" onClick={onDismiss} aria-label="Dismiss"><X className="h-4 w-4" /></button>
        </div>
      )}
      {error && <p role="alert" className="text-sm text-bad">{error}</p>}

      {loading && (
        <div aria-label="Loading" className="grid animate-pulse gap-4 sm:grid-cols-2">
          {[1, 2, 3, 4].map((i) => <div key={i} className="card h-40 bg-surface2" />)}
        </div>
      )}

      {datasets?.length === 0 && (
        <div className="card p-10 text-center">
          <UploadCloud className="mx-auto h-10 w-10 text-ink3" />
          <p className="my-3 text-sm text-ink2">Upload a CSV to see analytics</p>
          <button type="button" onClick={onUpload} className="btn btn-primary">Upload data</button>
        </div>
      )}

      {data && (
        <>
          {data.warnings.length > 0 && (
            <div className="card flex gap-3 p-4 text-sm text-ink2">
              <Info className="h-4 w-4 shrink-0 text-primary" />
              <ul>{data.warnings.map((w) => <li key={w}>{w}</li>)}</ul>
            </div>
          )}
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {data.kpis.map((k) => (
              <div key={k.key} className="card p-4">
                <p className="mono-label text-ink3">{k.label}</p>
                <p className="mt-1 break-words text-xl font-semibold text-ink">{format(k)}</p>
              </div>
            ))}
          </div>
          <div className="grid gap-4 lg:grid-cols-2">
            {data.charts.map((c) => (
              <div key={c.title} className={`card min-w-0 p-4 ${c.type === 'line' ? 'lg:col-span-2' : ''}`}>
                <p className="mb-3 text-sm font-medium text-ink">{c.title}</p>
                <ResponsiveContainer width="100%" height={c.type === 'pie' ? 340 : Math.max(280, c.type === 'bar' ? c.data.length * 32 + 60 : 0)}>{Chart(c)}</ResponsiveContainer>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
