import { useMemo, useState } from 'react'
import { ArrowRight, Info, Upload } from 'lucide-react'
import { COMPANY, KPIS, QUARTERS, ORDERS, PRODUCTS, YEARS, lakh, SUGGESTIONS } from '../data/demo'

const STATUS = { Paid: 'bg-good-bg text-good', Pending: 'bg-warn-bg text-warn', Overdue: 'bg-bad-bg text-bad' }
const AVATARS = ['#2a78d6', '#eb6834', '#1baf7a', '#6a5acd', '#c2417a']
const initialsOf = (n) => n.split(' ').slice(0, 2).map((w) => w[0]).join('')
const RANGES = [{ id: 'all', label: 'All' }, { id: '24', label: 'FY 2024' }, { id: '25', label: 'FY 2025' }, { id: '26', label: 'FY 2026' }]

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

function Kpi({ label, value, trend, tone }) {
  return (
    <div className="card relative p-4 sm:p-5">
      <span className="absolute left-0 top-0 h-[3px] w-12 rounded-tl-lg" style={{ background: 'linear-gradient(90deg,#ff5a5f,#ff8a3d)' }} />
      <p className="text-sm text-ink2">{label}</p>
      <p className="mt-1 text-[28px] font-semibold leading-tight tracking-tight text-ink">{value}</p>
      <p className={`mt-1 text-[13px] ${tone === 'bad' ? 'text-bad' : 'text-good'}`}>{trend}</p>
    </div>
  )
}

function RevenueChart({ data }) {
  const W = 640, H = 250, L = 38, R = 12, T = 12, B = 30
  const iw = W - L - R, ih = H - T - B
  const top = Math.ceil(Math.max(...data.map((d) => d.revenue)) / 20) * 20
  const x = (i) => L + (data.length === 1 ? iw / 2 : (i * iw) / (data.length - 1))
  const y = (v) => T + ih - (v / top) * ih
  const line = (k) => data.map((d, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(d[k]).toFixed(1)}`).join(' ')
  const ticks = [0, 1, 2, 3, 4].map((t) => (top / 4) * t)
  const step = data.length > 6 ? 2 : 1
  return (
    <div>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Revenue and expenses by quarter, in rupees lakh">
        {ticks.map((t) => (
          <g key={t}>
            <line x1={L} x2={W - R} y1={y(t)} y2={y(t)} stroke="var(--border)" />
            <text x={L - 8} y={y(t) + 3.5} textAnchor="end" fontSize="10" fontFamily="var(--font-mono)" fill="var(--text-3)">{t}</text>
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

const BRIEF = [
  ['Top customer', 'Arvind Textiles Ltd. with the largest recent order at ₹18.5 L.'],
  ['Margin', 'Net margin is 24.6%, up 0.5 pts on FY 2025.'],
  ['Outstanding', '₹15.0 L across 2 orders. Tapi Exports is overdue.'],
  ['Expenses', '75.4% of revenue, growing slower than sales.'],
  ['Top product', 'PulseERP Suite, about 27% of revenue.'],
]

export default function Demo({ user, onAsk, onNavigate, onOpenAuth }) {
  const [range, setRange] = useState('all')
  const [tab, setTab] = useState('All')
  const [q, setQ] = useState('')

  const data = useMemo(() => (range === 'all' ? QUARTERS : QUARTERS.filter((d) => d.label.endsWith(`'${range}`))), [range])
  const rows = tab === 'All' ? ORDERS : ORDERS.filter((o) => o.status === tab)
  const count = (s) => (s === 'All' ? ORDERS.length : ORDERS.filter((o) => o.status === s).length)
  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'
  const today = new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
  const maxShare = Math.max(...PRODUCTS.map((p) => p.share))

  return (
    <div>
      <div className="border-b border-line bg-warn-bg">
        <div className="flex items-start gap-2.5 px-4 py-2 text-[13px] text-warn sm:px-6">
          <Info className="mt-0.5 h-4 w-4 shrink-0" />
          <p>Viewing Demo Workspace (Sample Data: NovaCore Technologies Pvt. Ltd.) — Log in to upload your own CSV/SQL files.</p>
        </div>
      </div>

      <div className="space-y-4 px-4 py-6 sm:px-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-[28px] font-semibold tracking-tight text-ink">{greeting}, {user?.name ?? 'Guest'}</h1>
              <span className="mono-label inline-flex items-center gap-1.5 rounded border border-dashed border-line2 px-2 py-0.5 text-ink2"><i className="h-1.5 w-1.5 rounded-full bg-primary" /> Demo mode</span>
            </div>
            <p className="mt-0.5 text-sm text-ink2">Here&apos;s how {COMPANY} is doing. <span className="mono-label ml-1 text-ink3">{today}</span></p>
          </div>
          <div className="flex gap-2">
            <button type="button" onClick={() => onNavigate('ask')} className="btn btn-outline">Ask a question</button>
            <button type="button" onClick={() => (user ? onNavigate('upload') : onOpenAuth('login'))} className="btn btn-primary"><Upload className="h-4 w-4" /> Upload Data</button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">{KPIS.map((k) => <Kpi key={k.id} {...k} />)}</div>

        <Card title="Ask in plain English" badge="No SQL needed">
          <div className="px-5 py-4">
            <form onSubmit={(e) => { e.preventDefault(); if (q.trim()) onAsk(q.trim()) }} className="flex gap-2">
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="e.g. Which payments are overdue?" aria-label="Ask a question" className="field min-w-0 flex-1" />
              <button type="submit" className="btn btn-dark !px-4">Ask <ArrowRight className="h-4 w-4" /></button>
            </form>
            <div className="mt-3 flex flex-wrap gap-2">
              {SUGGESTIONS.map((s) => (
                <button key={s} type="button" onClick={() => onAsk(s)} className="rounded-md border border-dashed border-line2 bg-surface px-2.5 py-1.5 text-xs text-ink2 transition hover:border-solid hover:border-primary hover:text-ink">{s}</button>
              ))}
            </div>
          </div>
        </Card>

        <div className="grid gap-4 lg:grid-cols-3">
          <Card
            title="Revenue vs. expenses"
            className="lg:col-span-2"
            action={
              <div role="tablist" className="flex gap-1 text-[13px]">
                {RANGES.map((r) => (
                  <button key={r.id} role="tab" aria-selected={range === r.id} type="button" onClick={() => setRange(r.id)} className={`relative px-2 py-1 ${range === r.id ? 'font-medium text-ink' : 'text-ink3 hover:text-ink'}`}>
                    {r.label}{range === r.id && <span className="absolute inset-x-1 -bottom-[15px] h-0.5 bg-primary" />}
                  </button>
                ))}
              </div>
            }
          >
            <div className="px-5 pb-3 pt-4">
              <div className="mb-2 flex flex-wrap items-center gap-4 text-[13px] text-ink2">
                <span className="inline-flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded-[2px]" style={{ background: 'var(--c2)' }} /> Revenue</span>
                <span className="inline-flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded-[2px]" style={{ background: 'var(--c1)' }} /> Expenses</span>
                <span className="mono-label ml-auto text-ink3">₹ lakh</span>
              </div>
              <RevenueChart data={data} />
            </div>
          </Card>

          <Card title="Business brief" badge="Sample insights">
            <ul className="px-5 py-1">
              {BRIEF.map(([k, v]) => (
                <li key={k} className="border-b border-line py-3 last:border-0">
                  <p className="mono-label text-ink3">{k}</p>
                  <p className="mt-0.5 text-[14px] text-ink">{v}</p>
                </li>
              ))}
            </ul>
          </Card>
        </div>

        <Card title="Profit & loss overview" action={<span className="mono-label text-ink3">FY 2024 – FY 2026</span>}>
          <div className="grid gap-3 p-4 sm:grid-cols-2 xl:grid-cols-4">
            {[...YEARS.map((y, i) => ({ ...y, color: ['#a09a8d', 'var(--c1)', 'var(--c2)'][i] })),
              { fy: 'Total', revenue: 482, expenses: 363.4, margin: 24.6, color: 'var(--good)' }].map((y) => (
              <div key={y.fy} className="rounded-md border border-line bg-surface2 p-3.5" style={{ borderTop: `3px solid ${y.color}` }}>
                <p className="text-sm text-ink2">{y.fy}</p>
                <p className="mt-0.5 text-2xl font-semibold tracking-tight text-ink">{lakh(y.revenue)}</p>
                <p className="mt-0.5 font-mono text-[12px] text-ink3">Exp {lakh(y.expenses)} · Net {y.margin.toFixed(1)}%</p>
              </div>
            ))}
          </div>
        </Card>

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
                    {['Customer', 'Order', 'Product', 'Amount', 'Status'].map((h) => <th key={h} className={`px-5 py-2.5 font-medium ${h === 'Amount' ? 'text-right' : ''}`}>{h}</th>)}
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {rows.map((o) => (
                    <tr key={o.id} className="transition hover:bg-hover">
                      <td className="px-5 py-2.5">
                        <div className="flex items-center gap-2.5">
                          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-[11px] font-semibold text-white" style={{ background: AVATARS[ORDERS.indexOf(o) % AVATARS.length] }}>{initialsOf(o.customer)}</span>
                          <span className="font-medium text-ink">{o.customer}</span>
                        </div>
                      </td>
                      <td className="px-5 py-2.5 font-mono text-xs text-ink3">{o.id}</td>
                      <td className="px-5 py-2.5 text-ink2">{o.product}</td>
                      <td className="px-5 py-2.5 text-right font-medium tabular-nums text-ink">{o.amount}</td>
                      <td className="px-5 py-2.5"><span className={`inline-flex rounded px-2 py-0.5 text-xs font-medium ${STATUS[o.status]}`}>{o.status}</span></td>
                    </tr>
                  ))}
                  {!rows.length && <tr><td colSpan={5} className="px-5 py-8 text-center text-ink3">No orders in this status.</td></tr>}
                </tbody>
              </table>
            </div>
          </Card>

          <Card title="Revenue by product">
            <ul className="space-y-3 px-5 py-4">
              {PRODUCTS.map((p) => (
                <li key={p.name}>
                  <div className="flex items-baseline justify-between gap-2 text-sm">
                    <span className="truncate text-ink">{p.name}</span>
                    <span className="shrink-0 font-mono text-xs text-ink3">{p.share}% · {p.revenue}</span>
                  </div>
                  <div className="mt-1 h-2 rounded-sm bg-hover"><div className="h-2 rounded-sm" style={{ width: `${(p.share / maxShare) * 100}%`, background: 'var(--c1)' }} /></div>
                </li>
              ))}
            </ul>
            <p className="px-5 pb-4 text-xs text-ink3">Share of total revenue, FY 2024 – FY 2026.</p>
          </Card>
        </div>
      </div>
    </div>
  )
}
