import { ArrowRight, DatabaseZap, Network, HeartPulse, Upload, Table2, MessageSquareText, Check } from 'lucide-react'
import { Bubble } from '../components/DemoChat'

const STEPS = [
  { icon: Upload, title: 'Upload your data', body: 'Drop in a .csv spreadsheet or a .sql database export. No cleanup or formatting needed first.' },
  { icon: Table2, title: 'We structure it', body: 'Tables are parsed and validated, then mapped into revenue, expenses, orders and customers.' },
  { icon: MessageSquareText, title: 'Ask and review', body: 'Ask questions in everyday language and get answers with figures, tables and trends.' },
]

const ASK_POINTS = [
  'No SQL, formulas or report-building skills required',
  'Ask about revenue, expenses, margins, orders, customers and payments',
  'Answers come back as short summaries with the supporting numbers',
  'Built for owners, finance teams and operations managers',
]

const SAMPLE_CHAT = [
  { role: 'user', text: 'Which payments are overdue?' },
  {
    role: 'bot',
    text: 'Two orders are not fully settled, with ₹15.0 L outstanding in total.',
    table: { headers: ['Customer', 'Amount', 'Status'], rows: [['Kaveri Logistics', '₹12.2 L', 'Pending'], ['Tapi Exports', '₹2.8 L', 'Overdue']] },
  },
]

const FEATURES = [
  {
    icon: DatabaseZap,
    title: 'Automated SQL & CSV Ingestion',
    body: 'Seamless parsing of company databases, POS exports, and spreadsheets. Drop in a .sql dump or .csv export and we handle the structure.',
  },
  {
    icon: Network,
    title: 'Schema & P&L Standardization',
    body: 'Automatic mapping of revenue, expenses, orders, and customer metrics into one consistent profit-and-loss structure, with no manual setup.',
  },
  {
    icon: HeartPulse,
    title: 'Business Health Diagnostics',
    body: 'Automated variance checks, margin tracking, and trend reporting that show what changed in your business and where it changed.',
  },
]

export default function Home({ onNavigate, onOpenAuth }) {
  return (
    <>
      <section className="relative overflow-hidden">
        <div aria-hidden className="pointer-events-none absolute inset-0">
          <div className="absolute left-1/2 top-[-120px] h-[420px] w-[820px] -translate-x-1/2 rounded-full bg-crimson-600/20 blur-[120px]" />
          <div className="absolute right-[-80px] top-40 h-[260px] w-[260px] rounded-full bg-blue-500/10 blur-[100px]" />
        </div>

        <div className="relative mx-auto max-w-4xl px-4 pb-20 pt-20 text-center sm:px-6 sm:pt-28">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-medium text-zinc-300 backdrop-blur">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-crimson-400" /> Business data &amp; analytics platform
          </span>
          <h1 className="mt-6 text-4xl font-semibold leading-[1.1] tracking-tight text-zinc-50 sm:text-6xl">
            Turn raw company databases and spreadsheets into{' '}
            <span className="bg-gradient-to-r from-crimson-400 to-orange-400 bg-clip-text text-transparent">structured financial and operational insights</span>
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-zinc-400 sm:text-lg">
            Upload a CSV or SQL file and BusinessPulse AI parses your tables, standardizes your P&amp;L, and reports on revenue, expenses, and customer trends, in minutes instead of weeks.
          </p>
          <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <button
              type="button"
              onClick={() => onNavigate('demo')}
              className="inline-flex items-center gap-2 rounded-xl bg-crimson-500 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-crimson-500/30 transition hover:bg-crimson-400"
            >
              Try Live Demo <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onOpenAuth('signup')}
              className="rounded-xl border border-white/15 bg-white/5 px-6 py-3 text-sm font-semibold text-zinc-100 backdrop-blur transition hover:bg-white/10"
            >
              Get Started
            </button>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-24 sm:px-6">
        <div className="mb-10 text-center">
          <h2 className="text-2xl font-semibold tracking-tight text-zinc-50 sm:text-3xl">Everything you need, nothing you don&apos;t</h2>
          <p className="mt-2 text-zinc-400">Three core capabilities, built to be fast and bloat-free.</p>
        </div>
        <div className="grid gap-5 md:grid-cols-3">
          {FEATURES.map(({ icon, title, body }) => {
            const Icon = icon
            return (
            <article
              key={title}
              className="group rounded-2xl border border-white/10 bg-white/[0.03] p-6 backdrop-blur transition hover:border-crimson-400/40 hover:bg-white/[0.05]"
            >
              <div className="mb-4 grid h-11 w-11 place-items-center rounded-xl bg-crimson-500/10 text-crimson-400 ring-1 ring-crimson-500/20 transition group-hover:bg-crimson-500/20">
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="text-base font-semibold text-zinc-50">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-400">{body}</p>
            </article>
            )
          })}
        </div>
      </section>

      <section className="border-y border-white/10 bg-white/[0.02]">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-20 sm:px-6 lg:grid-cols-2">
          <div className="min-w-0">
            <span className="text-xs font-semibold uppercase tracking-wider text-crimson-400">Ask, don&apos;t query</span>
            <h2 className="mt-3 text-2xl font-semibold tracking-tight text-zinc-50 sm:text-3xl">Not everyone knows SQL. Everyone can ask a question.</h2>
            <p className="mt-3 text-zinc-400">
              Most business owners and managers never write database queries, and they shouldn&apos;t have to. Type a question the way you would ask a colleague, and BusinessPulse AI answers from your data.
            </p>
            <ul className="mt-6 space-y-3">
              {ASK_POINTS.map((p) => (
                <li key={p} className="flex items-start gap-3 text-sm text-zinc-300">
                  <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-crimson-500/15 text-crimson-400"><Check className="h-3 w-3" strokeWidth={3} /></span>
                  {p}
                </li>
              ))}
            </ul>
            <button
              type="button"
              onClick={() => onNavigate('demo')}
              className="mt-8 inline-flex items-center gap-2 rounded-xl bg-crimson-500 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-crimson-500/30 transition hover:bg-crimson-400"
            >
              Ask the demo a question <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="min-w-0 rounded-2xl border border-white/10 bg-zinc-900/60 p-5 shadow-2xl shadow-black/40 backdrop-blur" aria-label="Example conversation">
            <div className="space-y-4">
              {SAMPLE_CHAT.map((m, i) => <Bubble key={i} {...m} />)}
            </div>
            <div className="mt-5 rounded-xl border border-white/10 bg-zinc-950/70 px-4 py-2.5 text-sm text-zinc-500">Ask a question about the business...</div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <div className="mb-10 text-center">
          <h2 className="text-2xl font-semibold tracking-tight text-zinc-50 sm:text-3xl">How it works</h2>
          <p className="mt-2 text-zinc-400">From raw files to clear answers in three steps.</p>
        </div>
        <ol className="grid gap-5 md:grid-cols-3">
          {STEPS.map((st, i) => {
            const Icon = st.icon
            return (
              <li key={st.title} className="relative rounded-2xl border border-white/10 bg-white/[0.03] p-6 backdrop-blur">
                <span className="absolute right-5 top-4 text-4xl font-semibold text-white/[0.06]">{i + 1}</span>
                <div className="mb-4 grid h-10 w-10 place-items-center rounded-xl bg-crimson-500/10 text-crimson-400 ring-1 ring-crimson-500/20"><Icon className="h-5 w-5" /></div>
                <h3 className="font-semibold text-zinc-50">{st.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-zinc-400">{st.body}</p>
              </li>
            )
          })}
        </ol>

        <div className="mt-14 rounded-2xl border border-crimson-500/20 bg-gradient-to-br from-crimson-500/10 to-transparent p-8 text-center sm:p-10">
          <h3 className="text-xl font-semibold text-zinc-50 sm:text-2xl">See it on a real-looking company first</h3>
          <p className="mx-auto mt-2 max-w-xl text-sm text-zinc-400">Explore the demo workspace for NovaCore Technologies Pvt. Ltd. and ask it anything. No sign-up needed.</p>
          <button type="button" onClick={() => onNavigate('demo')} className="mt-6 inline-flex items-center gap-2 rounded-xl bg-crimson-500 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-crimson-500/30 transition hover:bg-crimson-400">
            Try Live Demo <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </section>
    </>
  )
}
