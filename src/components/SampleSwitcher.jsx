import { Factory, Laptop, ShoppingBag, Stethoscope, Utensils } from 'lucide-react'
import { DATASETS } from '../data/demo'

const ICONS = { Laptop, Utensils, ShoppingBag, Factory, Stethoscope }

export default function SampleSwitcher({ value, onChange }) {
  const active = DATASETS.find((d) => d.id === value)
  return (
    <div>
      <p className="mono-label mb-2 text-ink3">Choose sample data</p>
      <div role="radiogroup" aria-label="Sample company" className="flex gap-2 overflow-x-auto pb-1">
        {DATASETS.map((d) => {
          const Icon = ICONS[d.icon]
          const on = d.id === value
          return (
            <button
              key={d.id}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => onChange(d.id)}
              className={`flex shrink-0 items-center gap-2 rounded-md border px-3 py-2 text-sm font-medium transition ${on ? 'border-ink bg-ink text-bg' : 'border-line2 bg-surface text-ink2 hover:border-primary hover:text-ink'}`}
            >
              <Icon className="h-4 w-4" /> {d.label}
            </button>
          )
        })}
      </div>
      <p className="mt-2 text-[13px] text-ink2"><span className="font-medium text-ink">{active.company}</span> · {active.blurb}</p>
    </div>
  )
}
