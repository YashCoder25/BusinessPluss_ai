import { useEffect, useRef, useState } from 'react'
import { Bot, Send } from 'lucide-react'
import { SUGGESTIONS, GREETING, answerQuestion } from '../data/demo'

const REPLY_DELAY_MS = 700

export function ResultTable({ headers, rows }) {
  return (
    <div className="mt-3 overflow-x-auto rounded-lg border border-white/10">
      <table className="w-full min-w-[320px] text-left text-xs">
        <thead>
          <tr className="border-b border-white/10 bg-white/[0.03] text-zinc-500">
            {headers.map((h) => <th key={h} className="px-3 py-2 font-medium">{h}</th>)}
          </tr>
        </thead>
        <tbody className="divide-y divide-white/5">
          {rows.map((r, i) => (
            <tr key={i}>
              {r.map((c, j) => (
                <td key={j} className={`px-3 py-2 ${j === 0 ? 'text-zinc-200' : 'tabular-nums text-zinc-400'}`}>{c}</td>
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
        <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-crimson-500/15 text-crimson-400 ring-1 ring-crimson-500/20">
          <Bot className="h-4 w-4" />
        </span>
      )}
      <div
        className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
          isUser ? 'rounded-br-md bg-crimson-500 text-white' : 'rounded-bl-md border border-white/10 bg-zinc-900/80 text-zinc-200'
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
      <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-crimson-500/15 text-crimson-400 ring-1 ring-crimson-500/20">
        <Bot className="h-4 w-4" />
      </span>
      <div className="flex items-center gap-1 rounded-2xl rounded-bl-md border border-white/10 bg-zinc-900/80 px-4 py-3.5">
        {[0, 1, 2].map((i) => (
          <i key={i} className="h-1.5 w-1.5 animate-bounce rounded-full bg-zinc-500" style={{ animationDelay: `${i * 0.15}s` }} />
        ))}
      </div>
    </div>
  )
}

export default function DemoChat() {
  const [messages, setMessages] = useState([{ role: 'bot', text: GREETING }])
  const [typing, setTyping] = useState(false)
  const [input, setInput] = useState('')
  const scrollRef = useRef(null)
  const timer = useRef(null)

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
      setMessages((m) => [...m, { role: 'bot', ...answerQuestion(q) }])
      setTyping(false)
    }, REPLY_DELAY_MS)
  }

  return (
    <section className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] backdrop-blur">
      <div className="flex items-center gap-3 border-b border-white/10 px-5 py-4 sm:px-6">
        <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-crimson-400 to-crimson-600 text-white shadow-lg shadow-crimson-500/25">
          <Bot className="h-5 w-5" />
        </span>
        <div>
          <h2 className="text-base font-semibold text-zinc-50">Ask BusinessPulse</h2>
          <p className="text-xs text-zinc-400">Ask in plain English. No SQL needed. Answers come from the NovaCore sample data.</p>
        </div>
      </div>

      <div ref={scrollRef} className="h-[22rem] space-y-4 overflow-y-auto px-5 py-5 sm:px-6" aria-live="polite">
        {messages.map((m, i) => <Bubble key={i} {...m} />)}
        {typing && <TypingDots />}
      </div>

      <div className="border-t border-white/10 px-5 py-4 sm:px-6">
        <div className="mb-3 flex flex-wrap gap-2">
          {SUGGESTIONS.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => ask(s)}
              disabled={typing}
              className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-zinc-300 transition hover:border-crimson-400/50 hover:text-white disabled:opacity-50"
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
            className="min-w-0 flex-1 rounded-xl border border-white/10 bg-zinc-900/80 px-4 py-2.5 text-sm text-zinc-100 placeholder-zinc-500 outline-none transition focus:border-crimson-400/70 focus:ring-2 focus:ring-crimson-500/20"
          />
          <button
            type="submit"
            disabled={!input.trim() || typing}
            aria-label="Send"
            className="grid w-11 place-items-center rounded-xl bg-crimson-500 text-white shadow-lg shadow-crimson-500/25 transition hover:bg-crimson-400 disabled:cursor-not-allowed disabled:bg-zinc-800 disabled:text-zinc-500 disabled:shadow-none"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>
      </div>
    </section>
  )
}
