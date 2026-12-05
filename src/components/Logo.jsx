import { BarChart3 } from 'lucide-react'

export default function Logo({ onClick }) {
  return (
    <button type="button" onClick={onClick} className="flex items-center gap-2.5 rounded-lg" aria-label="BusinessPulse AI home">
      <span className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br from-crimson-400 to-crimson-600 shadow-lg shadow-crimson-500/30">
        <BarChart3 className="h-4.5 w-4.5 text-white" strokeWidth={2.5} />
      </span>
      <span className="hidden text-[15px] font-semibold sm:inline tracking-tight text-zinc-50">
        BusinessPulse <span className="text-crimson-400">AI</span>
      </span>
    </button>
  )
}
