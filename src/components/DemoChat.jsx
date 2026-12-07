import { useEffect, useRef, useState } from 'react'
import { Bot, Send } from 'lucide-react'
import { greeting, answerQuestion } from '../data/demo'

const REPLY_DELAY_MS = 700

export function ResultTable({ headers, rows }) {
  return (
    <div className="mt-3 overflow-x-auto rounded-md border border-line bg-surface">
      <table className="w-full min-w-[320px] text-left text-xs">
        <thead>
          <tr className="mono-label border-b border-line bg-surface2 text-ink3">
            {headers.map((h) => <th key={h} className="px-3 py-2 font-medium">{h}</th>)}
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {rows.map((r, i) => (
            <tr key={i}>
              {r.map((c, j) => (
                <td key={j} className={`px-3 py-2 ${j === 0 ? 'text-ink' : 'tabular-nums text-ink2'}`}>{c}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export function Bubble({ role, text, table }) {
  const isUser = role === 'user'
  return (
    <div className={`flex animate-fade-up gap-2.5 ${isUser ? 'justify-end' : 'justify-start'}`}>
      {!isUser && (
        <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-md border border-line bg-surface text-primary">
          <Bot className="h-4 w-4" />
        </span>
      )}
      <div
        className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
          isUser ? 'rounded-br-sm bg-ink text-bg' : 'rounded-bl-sm border border-line bg-surface2 text-ink'
        }`}
      >
        <p>{text}</p>
        {table && <ResultTable {...table} />}
      </div>
    </div>
  )
}

function TypingDots() {
  return (
    <div className="flex gap-2.5" aria-label="Assistant is typing">
      <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-md border border-line bg-surface text-primary">
        <Bot className="h-4 w-4" />
      </span>
      <div className="flex items-center gap-1 rounded-2xl rounded-bl-sm border border-line bg-surface2 px-4 py-3.5">
        {[0, 1, 2].map((i) => (
          <i key={i} className="h-1.5 w-1.5 animate-bounce rounded-full bg-ink3" style={{ animationDelay: `${i * 0.15}s` }} />
        ))}
      </div>
    </div>
  )
}

export default function DemoChat({ ds, initialQuestion, bodyClass = 'h-[22rem]' }) {
  const [messages, setMessages] = useState([{ role: 'bot', text: greeting(ds) }])
  const [typing, setTyping] = useState(false)
  const [input, setInput] = useState('')
  const scrollRef = useRef(null)
  const timer = useRef(null)

  const started = useRef(false)

  useEffect(() => () => clearTimeout(timer.current), [])

  // Keep the newest message in view without scrolling the whole page.
  useEffect(() => {
    const el = scrollRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [messages, typing])

  const ask = (question) => {
    const q = question.trim()
    if (!q || typing) return
    setMessages((m) => [...m, { role: 'user', text: q }])
    setInput('')
    setTyping(true)
    timer.current = setTimeout(() => {
      setMessages((m) => [...m, { role: 'bot', ...answerQuestion(ds, q) }])
      setTyping(false)
    }, REPLY_DELAY_MS)
  }

  // Auto-ask a question handed over from the dashboard or the top bar search.
  useEffect(() => {
    if (initialQuestion && !started.current) {
      started.current = true
      ask(initialQuestion)
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <section className="card relative overflow-hidden"><span className="grad-x absolute inset-x-0 top-0 h-0.5" />
      <div className="flex items-center gap-3 border-b border-line px-5 py-4 sm:px-6">
        <span className="grad-x grid h-9 w-9 place-items-center rounded-lg text-[#141414]">
          <Bot className="h-5 w-5" />
        </span>
        <div>
          <p className="mono-label text-ink3">Assistant · Sample data</p>
          <h2 className="text-base font-semibold text-ink">Ask BusinessPulse</h2>
          <p className="text-xs text-ink2">Ask in plain English. No SQL needed. Answers come from the {ds.company} sample data.</p>
        </div>
      </div>

      <div ref={scrollRef} className={`${bodyClass} space-y-4 overflow-y-auto px-5 py-5 sm:px-6`} aria-live="polite">
        {messages.map((m, i) => <Bubble key={i} {...m} />)}
        {typing && <TypingDots />}
      </div>

      <div className="border-t border-line bg-surface2 px-5 py-4 sm:px-6">
        <div className="mb-3 flex flex-wrap gap-2">
          {ds.suggestions.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => ask(s)}
              disabled={typing}
              className="rounded-md border border-dashed border-line2 bg-surface px-2.5 py-1.5 text-xs text-ink2 transition hover:border-solid hover:border-primary hover:text-ink disabled:opacity-50"
            >
              {s}
            </button>
          ))}
        </div>
        <form onSubmit={(e) => { e.preventDefault(); ask(input) }} className="flex gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask a question about the business..."
            aria-label="Ask a question"
            className="field min-w-0 flex-1"
          />
          <button
            type="submit"
            disabled={!input.trim() || typing}
            aria-label="Send"
            className="btn btn-primary !w-11 !px-0"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>
      </div>
    </section>
  )
}
