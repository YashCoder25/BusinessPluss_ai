import { useMemo, useState } from 'react'
import { ArrowRight, Info, Upload } from 'lucide-react'
import { briefFor, lakh, pct, summarize } from '../data/demo'
import SampleSwitcher from '../components/SampleSwitcher'

const STATUS = { Paid: 'bg-good-bg text-good', Pending: 'bg-warn-bg text-warn', Overdue: 'bg-bad-bg text-bad' }
const AVATARS = ['#2a78d6', '#eb6834', '#1baf7a', '#6a5acd', '#c2417a']
const PALETTE = ['var(--c1)', 'var(--c2)', '#1baf7a', '#eda100', '#e07ba6', '#4a3aa7']
const INVOICE_COLORS = { Raised: 'var(--c1)', Paid: '#1baf7a', Overdue: 'var(--c2)' }
const RANGES = [{ id: '24', label: 'FY 2024' }, { id: '25', label: 'FY 2025' }, { id: '26', label: 'FY 2026' }, { id: 'all', label: 'All time' }]
const initialsOf = (n) => n.split(' ').slice(0, 2).map((w) => w[0]).join('')

function Card({ title, badge, action, children, className = '' }) {
  return (
    <section className={`card overflow-hidden ${className}`}>
      <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-3.5">
        <div className="flex min-w-0 items-center gap-2.5">
          <h2 className="truncate text-[15px] font-semibold text-ink">{title}</h2>
          {badge && <span className="mono-label hidden shrink-0 items-center gap-1.5 rounded border border-dashed border-line2 px-1.5 py-0.5 text-ink2 sm:inline-flex"><i className="h-1.5 w-1.5 rounded-full bg-primary" />{badge}</span>}
        </div>
        {action}
      </div>
      {children}
    </section>
  )
}

function Kpi({ label, value, note, tone }) {
  return (
    <div className="card p-4">
      <p className="text-sm text-ink2">{label}</p>
      <p className="mt-1 text-[28px] font-semibold leading-tight tracking-tight text-ink">{value}</p>
      <p className={`mt-1 text-[13px] ${tone === 'bad' ? 'text-bad' : tone === 'good' ? 'text-good' : 'text-ink2'}`}>{note}</p>
    </div>
  )
}

function Legend({ items }) {
  return (
    <div className="mb-2 flex flex-wrap items-center gap-4 text-[13px] text-ink2">
      {items.map(([name, color]) => <span key={name} className="inline-flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded-[2px]" style={{ background: color }} /> {name}</span>)}
    </div>
  )
}

const niceTop = (max, unit = 20) => Math.max(unit, Math.ceil(max / unit) * unit)

function LineChart({ data }) {
  const W = 640, H = 250, L = 40, R = 12, T = 12, B = 30
  const iw = W - L - R, ih = H - T - B
  const top = niceTop(Math.max(...data.map((d) => d.revenue)), data.length > 6 ? 20 : 10)
  const x = (i) => L + (data.length === 1 ? iw / 2 : (i * iw) / (data.length - 1))
  const y = (v) => T + ih - (v / top) * ih
  const line = (k) => data.map((d, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(d[k]).toFixed(1)}`).join(' ')
  const step = data.length > 6 ? 2 : 1
  return (
    <div>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Revenue and expenses by quarter, in rupees lakh">
        {[0, 1, 2, 3, 4].map((t) => (top / 4) * t).map((t) => (
          <g key={t}>
            <line x1={L} x2={W - R} y1={y(t)} y2={y(t)} stroke="var(--border)" />
            <text x={L - 8} y={y(t) + 3.5} textAnchor="end" fontSize="10" fontFamily="var(--font-mono)" fill="var(--text-3)">{Math.round(t * 10) / 10}</text>
          </g>
        ))}
        <path d={`${line('revenue')} L${x(data.length - 1)} ${y(0)} L${x(0)} ${y(0)} Z`} fill="var(--c2)" opacity="0.1" />
        <path d={line('expenses')} fill="none" stroke="var(--c1)" strokeWidth="2" strokeLinejoin="round" />
        <path d={line('revenue')} fill="none" stroke="var(--c2)" strokeWidth="2.4" strokeLinejoin="round" />
        {data.map((d, i) => (
          <g key={d.label}>
            <circle cx={x(i)} cy={y(d.expenses)} r="3" fill="var(--surface)" stroke="var(--c1)" strokeWidth="1.8" />
            <circle cx={x(i)} cy={y(d.revenue)} r="3" fill="var(--surface)" stroke="var(--c2)" strokeWidth="1.8" />
            {i % step === 0 && <text x={x(i)} y={H - 8} textAnchor="middle" fontSize="10" fontFamily="var(--font-mono)" fill="var(--text-3)">{d.label}</text>}
          </g>
        ))}
      </svg>
      <details className="mt-1 text-sm text-ink2">
        <summary className="cursor-pointer select-none py-1 hover:text-ink">View data table</summary>
        <div className="mt-2 overflow-x-auto">
          <table className="w-full min-w-[320px] text-left font-mono text-xs">
            <thead><tr className="text-ink3"><th className="py-1 pr-4 font-medium">Quarter</th><th className="py-1 pr-4 font-medium">Revenue (₹ L)</th><th className="py-1 pr-4 font-medium">Expenses (₹ L)</th></tr></thead>
            <tbody>{data.map((d) => <tr key={d.label} className="border-t border-line"><td className="py-1 pr-4">{d.label}</td><td className="py-1 pr-4">{d.revenue}</td><td className="py-1 pr-4">{d.expenses}</td></tr>)}</tbody>
          </table>
        </div>
      </details>
    </div>
  )
}

function GroupedBars({ data }) {
  const W = 640, H = 250, L = 32, R = 8, T = 12, B = 30
  const iw = W - L - R, ih = H - T - B
  const keys = ['Raised', 'Paid', 'Overdue']
  const top = niceTop(Math.max(...data.flatMap((d) => keys.map((k) => d[k]))), 10)
  const y = (v) => T + ih - (v / top) * ih
  const gw = iw / data.length
  const bw = Math.min(16, (gw * 0.7) / 3)
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Invoices raised, paid and overdue by quarter">
      {[0, 1, 2, 3, 4].map((t) => (top / 4) * t).map((t) => (
        <g key={t}>
          <line x1={L} x2={W - R} y1={y(t)} y2={y(t)} stroke="var(--border)" />
          <text x={L - 8} y={y(t) + 3.5} textAnchor="end" fontSize="10" fontFamily="var(--font-mono)" fill="var(--text-3)">{Math.round(t * 10) / 10}</text>
        </g>
      ))}
      {data.map((d, i) => {
        const cx = L + gw * i + gw / 2
        return (
          <g key={d.label}>
            {keys.map((k, j) => <rect key={k} x={cx - (bw * 3) / 2 + j * bw + j} y={y(d[k])} width={bw} height={y(0) - y(d[k])} rx="2" fill={INVOICE_COLORS[k]} />)}
            <text x={cx} y={H - 8} textAnchor="middle" fontSize="10" fontFamily="var(--font-mono)" fill="var(--text-3)">{d.label}</text>
          </g>
        )
      })}
    </svg>
  )
}

function Donut({ rows, centerValue, centerLabel }) {
  const r = 62, c = 2 * Math.PI * r
  return (
    <svg viewBox="0 0 180 180" className="h-44 w-44 shrink-0" role="img" aria-label="Revenue mix">
      <g transform="rotate(-90 90 90)">
        {rows.map((row, i) => {
          const len = (row.share / 100) * c
          const start = (rows.slice(0, i).reduce((a, x) => a + x.share, 0) / 100) * c
          const dash = Math.max(len - 1.5, 0)
          return <circle key={row.name} cx="90" cy="90" r={r} fill="none" stroke={PALETTE[i % PALETTE.length]} strokeWidth="26" strokeDasharray={`${dash} ${c - dash}`} strokeDashoffset={-start} />
        })}
      </g>
      <text x="90" y="88" textAnchor="middle" fontSize="19" fontWeight="600" fill="var(--text)">{centerValue}</text>
      <text x="90" y="106" textAnchor="middle" fontSize="10" fontFamily="var(--font-mono)" fill="var(--text-3)">{centerLabel}</text>
    </svg>
  )
}

export default function Demo({ ds, onDatasetChange, user, onAsk, onNavigate, onOpenAuth }) {
  const [range, setRange] = useState('all')
  const [tab, setTab] = useState('All')
  const [q, setQ] = useState('')

  const s = useMemo(() => summarize(ds, range), [ds, range])
  const rows = tab === 'All' ? ds.orders : ds.orders.filter((o) => o.status === tab)
  const count = (st) => (st === 'All' ? ds.orders.length : ds.orders.filter((o) => o.status === st).length)
  const maxShare = Math.max(...ds.dist.map((d) => d.share))
  const today = new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
  const rangeLabel = RANGES.find((r) => r.id === range).label

  return (
    <div>
      <div className="border-b border-line bg-warn-bg">
        <div className="flex items-start gap-2.5 px-4 py-2 text-[13px] text-warn sm:px-6">
          <Info className="mt-0.5 h-4 w-4 shrink-0" />
          <p>Viewing Demo Workspace (Sample Data: {ds.company}) — Log in to upload your own CSV/SQL files.</p>
        </div>
      </div>

      <div className="space-y-4 px-4 py-6 sm:px-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-[28px] font-semibold tracking-tight text-ink">Business Analytics</h1>
              <span className="mono-label inline-flex items-center gap-1.5 rounded border border-dashed border-line2 px-2 py-0.5 text-ink2"><i className="h-1.5 w-1.5 rounded-full bg-primary" /> Demo analytics</span>
            </div>
            <p className="mt-0.5 text-sm text-ink2">Understand your revenue, costs and payments in one place. <span className="mono-label ml-1 text-ink3">{today}</span></p>
          </div>
          <div role="tablist" aria-label="Date range" className="flex gap-1 border-b border-line text-[14px]">
            {RANGES.map((r) => (
              <button key={r.id} role="tab" aria-selected={range === r.id} type="button" onClick={() => setRange(r.id)} className={`relative px-3 py-2 ${range === r.id ? 'font-medium text-ink' : 'text-ink3 hover:text-ink'}`}>
                {r.label}{range === r.id && <span className="absolute inset-x-1 -bottom-px h-0.5 bg-primary" />}
              </button>
            ))}
          </div>
        </div>

        <SampleSwitcher value={ds.id} onChange={onDatasetChange} />

        <div className="grid grid-cols-2 gap-3 lg:grid-cols-3 xl:grid-cols-6">
          <Kpi label="Total Revenue" value={lakh(s.revenue)} note={s.growth} tone="good" />
          <Kpi label="Net Profit" value={lakh(Math.round(s.net * 10) / 10)} note={`After ${lakh(Math.round(s.expenses * 10) / 10)} expenses`} />
          <Kpi label="Net Profit Margin" value={pct(s.margin)} note={rangeLabel} />
          <Kpi label={ds.customers.label} value={ds.customers.value} note={ds.customers.note} />
          <Kpi label="Outstanding Payments" value={ds.outstanding.value} note={ds.outstanding.note} tone="bad" />
          <Kpi label={ds.avg.label} value={ds.avg.value} note={ds.avg.note} />
        </div>

        <Card title="Ask in plain English" badge="No SQL needed">
          <div className="px-5 py-4">
            <form onSubmit={(e) => { e.preventDefault(); if (q.trim()) onAsk(q.trim()) }} className="flex gap-2">
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="e.g. Which payments are overdue?" aria-label="Ask a question" className="field min-w-0 flex-1" />
              <button type="submit" className="btn btn-dark !px-4">Ask <ArrowRight className="h-4 w-4" /></button>
            </form>
            <div className="mt-3 flex flex-wrap gap-2">
              {ds.suggestions.map((sg) => (
                <button key={sg} type="button" onClick={() => onAsk(sg)} className="rounded-md border border-dashed border-line2 bg-surface px-2.5 py-1.5 text-xs text-ink2 transition hover:border-solid hover:border-primary hover:text-ink">{sg}</button>
              ))}
            </div>
          </div>
        </Card>

        <div className="grid gap-4 lg:grid-cols-5">
          <Card title="Revenue growth" className="lg:col-span-3">
            <div className="px-5 pb-3 pt-4">
              <div className="flex items-start justify-between gap-3"><Legend items={[['Revenue', 'var(--c2)'], ['Expenses', 'var(--c1)']]} /><span className="mono-label text-ink3">₹ lakh</span></div>
              <LineChart data={s.quarters} />
            </div>
          </Card>
          <Card title={ds.distTitle} className="lg:col-span-2">
            <ul className="space-y-2.5 px-5 py-4">
              {ds.dist.map((d) => (
                <li key={d.name} className="grid grid-cols-[minmax(0,9rem)_1fr_auto] items-center gap-3 text-sm">
                  <span className="truncate text-ink">{d.name}</span>
                  <span className="h-2.5 rounded-sm bg-hover"><span className="block h-2.5 rounded-sm" style={{ width: `${(d.share / maxShare) * 100}%`, background: 'var(--c1)' }} /></span>
                  <span className="text-right font-mono text-xs text-ink3">{d.share}% · {d.amount}</span>
                </li>
              ))}
            </ul>
            <p className="px-5 pb-4 text-xs text-ink3">Share of total revenue, {ds.period}. Not affected by the date range.</p>
          </Card>
        </div>

        <div className="grid gap-4 lg:grid-cols-5">
          <Card title="Invoice performance" className="lg:col-span-3">
            <div className="px-5 pb-3 pt-4">
              <Legend items={Object.entries(INVOICE_COLORS)} />
              <GroupedBars data={ds.invoices} />
            </div>
          </Card>
          <Card title={ds.mixTitle} className="lg:col-span-2">
            <div className="flex flex-col items-center gap-5 px-5 py-5 sm:flex-row">
              <Donut rows={ds.mix} centerValue={lakh(ds.totalRev)} centerLabel="revenue" />
              <ul className="w-full min-w-0 flex-1">
                {ds.mix.map((m, i) => (
                  <li key={m.name} className="flex items-center gap-2 border-b border-line py-1.5 text-sm last:border-0">
                    <i className="h-2.5 w-2.5 shrink-0 rounded-[2px]" style={{ background: PALETTE[i % PALETTE.length] }} />
                    <span className="min-w-0 flex-1 truncate text-ink">{m.name}</span>
                    <span className="font-mono text-xs text-ink3">{m.share}%</span>
                  </li>
                ))}
              </ul>
            </div>
          </Card>
        </div>

        <div className="grid gap-4 lg:grid-cols-3">
          <Card title="Recent orders" className="lg:col-span-2">
            <div role="tablist" className="flex gap-4 overflow-x-auto border-b border-line px-5 text-[14px]">
              {['All', 'Paid', 'Pending', 'Overdue'].map((t) => (
                <button key={t} role="tab" aria-selected={tab === t} type="button" onClick={() => setTab(t)} className={`relative flex items-center gap-1.5 whitespace-nowrap py-2.5 ${tab === t ? 'font-medium text-ink' : 'text-ink3 hover:text-ink'}`}>
                  {t} <span className="rounded-full bg-hover px-1.5 font-mono text-[11px] text-ink2">{count(t)}</span>
                  {tab === t && <span className="absolute inset-x-0 -bottom-px h-0.5 bg-primary" />}
                </button>
              ))}
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[560px] text-left text-sm">
                <thead>
                  <tr className="mono-label bg-surface2 text-ink3">
                    {['Customer', 'Order', ds.itemLabel, 'Amount', 'Status'].map((h) => <th key={h} className={`px-5 py-2.5 font-medium ${h === 'Amount' ? 'text-right' : ''}`}>{h}</th>)}
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {rows.map((o) => (
                    <tr key={o.id} className="transition hover:bg-hover">
                      <td className="px-5 py-2.5">
                        <div className="flex items-center gap-2.5">
                          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-[11px] font-semibold text-white" style={{ background: AVATARS[ds.orders.indexOf(o) % AVATARS.length] }}>{initialsOf(o.customer)}</span>
                          <span className="font-medium text-ink">{o.customer}</span>
                        </div>
                      </td>
                      <td className="px-5 py-2.5 font-mono text-xs text-ink3">{o.id}</td>
                      <td className="px-5 py-2.5 text-ink2">{o.item}</td>
                      <td className="px-5 py-2.5 text-right font-medium tabular-nums text-ink">{lakh(o.amount)}</td>
                      <td className="px-5 py-2.5"><span className={`inline-flex rounded px-2 py-0.5 text-xs font-medium ${STATUS[o.status]}`}>{o.status}</span></td>
                    </tr>
                  ))}
                  {!rows.length && <tr><td colSpan={5} className="px-5 py-8 text-center text-ink3">Nothing in this status.</td></tr>}
                </tbody>
              </table>
            </div>
          </Card>

          <Card title="Business brief" badge="Sample insights">
            <ul className="px-5 py-1">
              {briefFor(ds).map(([k, v]) => (
                <li key={k} className="border-b border-line py-3 last:border-0">
                  <p className="mono-label text-ink3">{k}</p>
                  <p className="mt-0.5 text-[14px] text-ink">{v}</p>
                </li>
              ))}
            </ul>
            <div className="border-t border-line p-4">
              <button type="button" onClick={() => (user ? onNavigate('upload') : onOpenAuth('login'))} className="btn btn-primary w-full"><Upload className="h-4 w-4" /> Upload your own data</button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}
