import { useEffect, useState } from 'react'
import { ArrowRight, ArrowDown, CornerDownLeft, DatabaseZap, Network, HeartPulse, Upload, Table2, MessageSquareText, Check } from 'lucide-react'
import { Bubble } from '../components/DemoChat'
import { QUARTERS } from '../data/demo'

const TYPED_QUESTIONS = [
  'What is my profit margin this year?',
  'Which payments are overdue?',
  'Show quarterly revenue vs expenses.',
  'Which product earns the most?',
  'How many active customers do I have?',
]

const CAPABILITIES = ['SQL & CSV ingestion', 'Schema & P&L standardization', 'Business health diagnostics', 'Ask in plain English']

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

const ASK_POINTS = [
  'No SQL, formulas or report-building skills required',
  'Ask about revenue, expenses, margins, orders, customers and payments',
  'Answers come back as short summaries with the supporting numbers',
  'Built for owners, finance teams and operations managers',
]

const STEPS = [
  { icon: Upload, title: 'Upload your data', body: 'Drop in a .csv spreadsheet or a .sql database export. No cleanup or formatting needed first.' },
  { icon: Table2, title: 'We structure it', body: 'Tables are parsed and validated, then mapped into revenue, expenses, orders and customers.' },
  { icon: MessageSquareText, title: 'Ask and review', body: 'Ask questions in everyday language and get answers with figures, tables and trends.' },
]

const SAMPLE_CHAT = [
  { role: 'user', text: 'Which payments are overdue?' },
  {
    role: 'bot',
    text: 'Two orders are not fully settled, with ₹15.0 L outstanding in total.',
    table: { headers: ['Customer', 'Amount', 'Status'], rows: [['Kaveri Logistics', '₹12.2 L', 'Pending'], ['Tapi Exports', '₹2.8 L', 'Overdue']] },
  },
]

const prefersReducedMotion = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

/* Typewriter that cycles through sample questions. */
function useTypewriter(lines) {
  const [idx, setIdx] = useState(0)
  const [text, setText] = useState(() => (prefersReducedMotion() ? lines[0] : ''))

  useEffect(() => {
    if (prefersReducedMotion()) return
    const full = lines[idx]
    let i = 0
    let hold
    const type = setInterval(() => {
      i += 1
      setText(full.slice(0, i))
      if (i >= full.length) {
        clearInterval(type)
        hold = setTimeout(() => { setText(''); setIdx((n) => (n + 1) % lines.length) }, 1800)
      }
    }, 45)
    return () => { clearInterval(type); clearTimeout(hold) }
  }, [idx, lines])

  return { text, idx }
}

function AssistantBox() {
  const { text, idx } = useTypewriter(TYPED_QUESTIONS)
  return (
    <div className="corners max-w-sm" aria-hidden>
      <div className="border border-line2 bg-bg/80">
        <div className="mono-label flex items-center justify-between border-b border-line px-3 py-2 text-ink2">
          <span className="flex items-center gap-2"><i className="h-1.5 w-1.5 rounded-full bg-primary" /> Business assistant</span>
          <span className="text-ink3">0{idx + 1} / 0{TYPED_QUESTIONS.length}</span>
        </div>
        <p className="min-h-[5.25rem] px-3 py-3 text-[15px] leading-snug text-ink">
          {text}<span className="ml-0.5 inline-block h-[1.05em] w-px translate-y-0.5 bg-ink" style={{ animation: 'caret 1s steps(1) infinite' }} />
        </p>
        <div className="mono-label flex items-center justify-between border-t border-line px-3 py-2 text-ink3">
          <span>Ask BusinessPulse</span>
          <span className="grid h-5 w-5 place-items-center border border-line2"><CornerDownLeft className="h-3 w-3" /></span>
        </div>
      </div>
    </div>
  )
}

/* Original centerpiece: a "pulse monitor" panel driven by the demo quarterly data. */
function PulseMonitor() {
  const max = Math.max(...QUARTERS.map((q) => q.revenue))
  return (
    <div className="relative mx-auto w-full max-w-[340px]">
      <div className="rounded-[2.2rem] p-[3px]" style={{ background: 'conic-gradient(from 200deg,#ffb347,#ff8a3d 18%,#ff5a5f 34%,#ff3d8b 50%,#ff5a5f 66%,#ff8a3d 82%,#ffb347)' }}>
        <div className="flex aspect-[4/5] flex-col justify-between overflow-hidden rounded-[2.05rem] bg-[#0b0b0c] p-6 text-white">
          <div className="mono-label flex items-center justify-between text-white/55">
            <span className="flex items-center gap-2"><i className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#ff5a5f]" /> Live · NovaCore</span>
            <span>FY 24–26</span>
          </div>

          <div>
            <svg viewBox="0 0 300 56" className="w-full" fill="none" aria-hidden>
              <defs>
                <linearGradient id="ecg" x1="0" x2="1">
                  <stop offset="0" stopColor="#ffb347" /><stop offset=".6" stopColor="#ff5a5f" /><stop offset="1" stopColor="#ff3d8b" />
                </linearGradient>
              </defs>
              <path d="M0 30 H70 L82 30 L92 8 L104 50 L114 30 H170 L180 30 L190 16 L200 38 L208 30 H300" stroke="url(#ecg)" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="420" style={{ animation: 'ecg 2.6s ease-out infinite alternate' }} />
            </svg>

            <div className="mt-5 flex h-36 items-end gap-1.5">
              {QUARTERS.map((q, i) => (
                <div
                  key={q.label}
                  className="grad-x flex-1 origin-bottom rounded-t-[3px]"
                  style={{ height: `${(q.revenue / max) * 100}%`, opacity: 0.45 + (i / QUARTERS.length) * 0.55, animation: `rise .7s ${i * 0.06}s cubic-bezier(.2,.7,.2,1) both` }}
                />
              ))}
            </div>
          </div>

          <div>
            <p className="mono-label text-white/55">Net profit margin</p>
            <p className="mt-1 text-5xl font-semibold tracking-tight">24.6%</p>
          </div>
        </div>
      </div>

      <div className="absolute bottom-24 right-full mr-3 hidden border border-line2 bg-surface px-3 py-2 xl:block" style={{ boxShadow: 'var(--shadow)' }}>
        <p className="mono-label whitespace-nowrap text-ink3">Top order</p>
        <p className="whitespace-nowrap text-sm font-semibold text-ink">₹18.5 L</p>
      </div>
      <div className="absolute left-full top-28 ml-3 hidden border border-line2 bg-surface px-3 py-2 xl:block" style={{ boxShadow: 'var(--shadow)' }}>
        <p className="mono-label whitespace-nowrap text-ink3">YoY growth</p>
        <p className="text-sm font-semibold text-good">+28.9%</p>
      </div>
    </div>
  )
}

function SectionHead({ n, label, title, sub }) {
  return (
    <div className="mb-10">
      <p className="mono-label flex items-center gap-2 text-ink2"><i className="h-1.5 w-1.5 bg-primary" />{n} — {label}</p>
      <h2 className="mt-3 max-w-2xl text-3xl font-semibold leading-tight tracking-tight text-ink sm:text-4xl">{title}</h2>
      {sub && <p className="mt-2 max-w-xl text-ink2">{sub}</p>}
    </div>
  )
}

export default function Home({ onNavigate, onOpenAuth }) {
  return (
    <>
      {/* ───────── 01 Hero ───────── */}
      <section className="relative overflow-hidden lg:min-h-[calc(100svh-4rem)]">
        <div aria-hidden className="pointer-events-none absolute inset-0 hidden lg:block">
          <span className="rule-v" style={{ left: 'var(--pad)' }} />
          <span className="rule-v" style={{ left: '31%' }} />
          <span className="rule-v" style={{ left: '74%' }} />
          <span className="rule-v" style={{ right: 'var(--pad)' }} />
          <span className="rule-h" style={{ bottom: '56px' }} />
          <span className="cross" style={{ left: '31%', bottom: '56px' }} />
          <span className="cross" style={{ left: '74%', bottom: '56px' }} />
          <span className="cross" style={{ left: 'var(--pad)', bottom: '56px' }} />
        </div>

        <div className="relative grid lg:min-h-[calc(100svh-4rem-56px)] lg:grid-cols-[31%_43%_26%]">
          {/* left: headline + assistant */}
          <div className="flex flex-col-reverse justify-between gap-10 px-[var(--pad)] pb-10 pt-10 lg:col-start-1 lg:row-start-1 lg:pl-[calc(var(--pad)+1rem)] lg:pr-8 lg:pt-12">
            <div>
              <p className="mono-label mb-4 flex items-center gap-2 text-ink2"><i className="h-1.5 w-1.5 bg-primary" /> Your business data. Made readable.</p>
              <h1 className="text-[clamp(2.4rem,3.3vw,3.4rem)] font-medium tracking-[-0.03em] text-ink">
                <span className="boxed boxed-grad whitespace-nowrap">Raw Data</span>
                <br />
                <span className="boxed mt-2 whitespace-nowrap">Clear Answers</span>
              </h1>
            </div>
            <AssistantBox />
          </div>

          {/* center: pulse monitor */}
          <div className="order-3 flex items-center justify-center px-6 py-10 lg:col-start-2 lg:row-start-1 lg:order-none">
            <PulseMonitor />
          </div>

          {/* right: capabilities + copy + CTAs */}
          <div className="flex flex-col justify-between gap-10 px-[var(--pad)] pb-10 lg:col-start-3 lg:row-start-1 lg:pl-8 lg:pr-[calc(var(--pad)+1rem)] lg:pt-12">
            <div className="hidden lg:block">
              <ul className="mono-label border-t border-line2">
                {CAPABILITIES.map((c, i) => (
                  <li key={c} className="flex items-center justify-between border-b border-line2 py-1.5 text-ink">
                    {c}
                    <i className={`h-1.5 w-1.5 ${i === 0 ? 'bg-primary' : 'bg-ink'}`} />
                  </li>
                ))}
              </ul>
              <p className="mono-label mt-3 text-ink3">One workspace · Four stages</p>
            </div>
            <div>
              <p className="text-[15px] leading-relaxed text-ink2">
                Turn raw company databases and spreadsheets into structured financial and operational insights. Upload a CSV or SQL file, then review your numbers or simply ask.
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <button type="button" onClick={() => onOpenAuth('signup')} className="btn btn-dark !px-5 !py-3">
                  Get Started <ArrowRight className="h-4 w-4" />
                </button>
                <button type="button" onClick={() => onNavigate('demo')} className="btn btn-outline !px-5 !py-3">
                  Try Live Demo
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="relative hidden h-14 items-center justify-between px-[var(--pad)] lg:flex">
          <span className="mono-label text-ink3">01 — Intro</span>
          <a href="#tools" className="mono-label flex items-center gap-2 text-ink3 hover:text-ink">Scroll <span className="grid h-6 w-6 place-items-center border border-line2"><ArrowDown className="h-3 w-3" /></span></a>
        </div>
      </section>

      {/* ───────── 02 Tools ───────── */}
      <section id="tools" className="border-t border-line">
        <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
          <SectionHead n="02" label="Tools" title="Everything you need, nothing you don't." sub="Three core business tools, built to be fast and bloat-free." />
          <div className="grid gap-4 md:grid-cols-3">
            {FEATURES.map(({ icon, title, body }, i) => {
              const Icon = icon
              return (
                <article key={title} className="card group relative p-6 transition hover:border-line2" style={{ boxShadow: 'none' }}>
                  <span className="grad-x absolute left-0 top-0 h-0.5 w-12 transition-all group-hover:w-full" />
                  <div className="mb-6 flex items-center justify-between">
                    <span className="grid h-10 w-10 place-items-center rounded-md border border-line bg-surface2 text-primary"><Icon className="h-5 w-5" /></span>
                    <span className="mono-label text-ink3">0{i + 1}</span>
                  </div>
                  <h3 className="text-lg font-semibold tracking-tight text-ink">{title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink2">{body}</p>
                </article>
              )
            })}
          </div>
        </div>
      </section>

      {/* ───────── 03 Ask ───────── */}
      <section className="border-y border-line bg-surface2">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-20 sm:px-6 lg:grid-cols-2">
          <div className="min-w-0">
            <p className="mono-label flex items-center gap-2 text-ink2"><i className="h-1.5 w-1.5 bg-primary" />03 — Ask, don&apos;t query</p>
            <h2 className="mt-3 text-3xl font-semibold leading-tight tracking-tight text-ink sm:text-4xl">Not everyone knows SQL. Everyone can ask a question.</h2>
            <p className="mt-3 text-ink2">
              Most business owners and managers never write database queries, and they shouldn&apos;t have to. Type a question the way you would ask a colleague, and BusinessPulse AI answers from your data.
            </p>
            <ul className="mt-6 space-y-3">
              {ASK_POINTS.map((p) => (
                <li key={p} className="flex items-start gap-3 text-sm text-ink">
                  <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-sm bg-ink text-bg"><Check className="h-3 w-3" strokeWidth={3} /></span>
                  {p}
                </li>
              ))}
            </ul>
            <button type="button" onClick={() => onNavigate('demo')} className="btn btn-dark mt-8 !px-5 !py-3">
              Ask the demo a question <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="corners min-w-0" aria-label="Example conversation">
            <div className="card p-5">
              <p className="mono-label mb-4 flex items-center justify-between text-ink3"><span>Assistant</span><span>Sample data</span></p>
              <div className="space-y-4">{SAMPLE_CHAT.map((m, i) => <Bubble key={i} {...m} />)}</div>
              <div className="field mt-5 !py-2.5 text-ink3">Ask a question about the business...</div>
            </div>
          </div>
        </div>
      </section>

      {/* ───────── 04 How it works ───────── */}
      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <SectionHead n="04" label="How it works" title="From raw files to clear answers in three steps." />
        <ol className="grid overflow-hidden rounded-lg border border-line bg-surface md:grid-cols-3">
          {STEPS.map((st, i) => {
            const Icon = st.icon
            return (
              <li key={st.title} className={`relative p-6 ${i > 0 ? 'border-t border-line md:border-l md:border-t-0' : ''}`}>
                <p className="mono-label flex items-center gap-2 text-ink3"><span className="border border-line2 px-1.5 py-0.5">0{i + 1}</span> Step</p>
                <div className="my-5 grid h-10 w-10 place-items-center rounded-md border border-line bg-surface2 text-primary"><Icon className="h-5 w-5" /></div>
                <h3 className="font-semibold text-ink">{st.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink2">{st.body}</p>
              </li>
            )
          })}
        </ol>

        <div className="relative mt-14 overflow-hidden rounded-lg bg-[#141414] p-8 text-center text-white sm:p-12">
          <span className="grad-x absolute inset-x-0 bottom-0 h-1" />
          <p className="mono-label text-white/55">Free to explore</p>
          <h3 className="mt-3 text-2xl font-semibold tracking-tight sm:text-3xl">See it on a real-looking company first</h3>
          <p className="mx-auto mt-2 max-w-xl text-sm text-white/65">Explore the demo workspace for NovaCore Technologies Pvt. Ltd. and ask it anything. No sign-up needed.</p>
          <button type="button" onClick={() => onNavigate('demo')} className="btn btn-primary mt-6 !px-6 !py-3">
            Try Live Demo <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </section>
    </>
  )
}
