import { Info, TrendingUp } from 'lucide-react'
import { COMPANY, KPIS, QUARTERS, ORDERS } from '../data/demo'
import DemoChat from '../components/DemoChat'

const STATUS = {
  Paid: 'bg-emerald-500/10 text-emerald-400 ring-emerald-500/20',
  Pending: 'bg-amber-500/10 text-amber-400 ring-amber-500/20',
  Overdue: 'bg-crimson-500/10 text-crimson-400 ring-crimson-500/20',
}

function KpiCard({ label, value, note, trend }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 backdrop-blur">
      <p className="text-sm text-zinc-400">{label}</p>
      <p className="mt-2 text-3xl font-semibold tracking-tight text-zinc-50">{value}</p>
      <div className="mt-3 flex items-center justify-between text-xs">
        <span className="text-zinc-500">{note}</span>
        <span className="inline-flex items-center gap-1 font-medium text-emerald-400">
          <TrendingUp className="h-3.5 w-3.5" /> {trend}
        </span>
      </div>
    </div>
  )
}

function QuarterlyChart() {
  const max = Math.max(...QUARTERS.map((q) => q.revenue))
  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-4 text-xs text-zinc-400">
        <span className="inline-flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded-sm bg-crimson-500" /> Revenue</span>
        <span className="inline-flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded-sm bg-zinc-500" /> Expenses</span>
        <span className="ml-auto">₹ lakh</span>
      </div>
      <div className="flex h-52 items-end gap-1.5 sm:gap-3" role="img" aria-label="Quarterly revenue versus expenses, FY 2024 to FY 2026">
        {QUARTERS.map((q) => (
          <div key={q.label} className="group relative flex h-full flex-1 flex-col justify-end">
            <div className="flex flex-1 items-end justify-center gap-0.5">
              <div className="w-full max-w-4 rounded-t bg-gradient-to-t from-crimson-600 to-crimson-400 transition group-hover:brightness-125" style={{ height: `${(q.revenue / max) * 100}%` }} />
              <div className="w-full max-w-4 rounded-t bg-zinc-600 transition group-hover:bg-zinc-500" style={{ height: `${(q.expenses / max) * 100}%` }} />
            </div>
            <div className="pointer-events-none absolute -top-1 left-1/2 z-10 hidden -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-md border border-white/10 bg-zinc-900 px-2 py-1 text-xs text-zinc-200 shadow-lg group-hover:block">
              {q.label}: {q.revenue} vs {q.expenses}
            </div>
          </div>
        ))}
      </div>
      <div className="mt-2 flex gap-1.5 sm:gap-3">
        {QUARTERS.map((q) => (
          <span key={q.label} className="flex-1 text-center text-[10px] leading-tight text-zinc-500 sm:text-xs">
            {q.label.split(' ')[0]}
            <br className="sm:hidden" />
            <span className="hidden sm:inline"> </span>
            {q.label.split(' ')[1]}
          </span>
        ))}
      </div>
    </div>
  )
}

export default function Demo() {
  return (
    <div>
      <div className="border-b border-crimson-500/20 bg-crimson-500/10">
        <div className="mx-auto flex max-w-6xl items-start gap-2.5 px-4 py-2.5 text-sm text-crimson-400 sm:px-6">
          <Info className="mt-0.5 h-4 w-4 shrink-0" />
          <p>Viewing Demo Workspace (Sample Data: NovaCore Technologies Pvt. Ltd.) — Log in to upload your own CSV/SQL files.</p>
        </div>
      </div>

      <div className="mx-auto max-w-6xl space-y-6 px-4 py-10 sm:px-6">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-50">{COMPANY}</h1>
          <p className="mt-1 text-sm text-zinc-400">Business health overview · FY 2024 – FY 2026</p>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {KPIS.map((k) => <KpiCard key={k.id} {...k} />)}
        </div>

        <DemoChat />

        <section className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 backdrop-blur sm:p-6">
          <h2 className="text-base font-semibold text-zinc-50">Quarterly Revenue vs. Expenses</h2>
          <p className="mb-5 mt-0.5 text-sm text-zinc-400">Revenue growth has outpaced spend since Q1 FY 2024.</p>
          <QuarterlyChart />
        </section>

        <section className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] backdrop-blur">
          <div className="px-5 pb-3 pt-5 sm:px-6">
            <h2 className="text-base font-semibold text-zinc-50">Recent Orders</h2>
            <p className="mt-0.5 text-sm text-zinc-400">Latest five orders</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead>
                <tr className="border-y border-white/10 text-xs uppercase tracking-wider text-zinc-500">
                  {['Order', 'Customer', 'Product', 'Amount', 'Status'].map((h) => (
                    <th key={h} className={`px-5 py-2.5 font-medium sm:px-6 ${h === 'Amount' ? 'text-right' : ''}`}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {ORDERS.map((o) => (
                  <tr key={o.id} className="transition hover:bg-white/[0.03]">
                    <td className="px-5 py-3 font-mono text-xs text-zinc-400 sm:px-6">{o.id}</td>
                    <td className="px-5 py-3 text-zinc-200 sm:px-6">{o.customer}</td>
                    <td className="px-5 py-3 text-zinc-400 sm:px-6">{o.product}</td>
                    <td className="px-5 py-3 text-right font-medium tabular-nums text-zinc-100 sm:px-6">{o.amount}</td>
                    <td className="px-5 py-3 sm:px-6">
                      <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${STATUS[o.status]}`}>{o.status}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  )
}
