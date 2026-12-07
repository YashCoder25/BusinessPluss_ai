import DemoChat from '../components/DemoChat'
import SampleSwitcher from '../components/SampleSwitcher'

export default function Ask({ ds, question, onDatasetChange }) {
  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <p className="mono-label text-ink3">Workspace / Ask BusinessPulse</p>
      <div className="mt-1 flex flex-wrap items-center gap-3">
        <h1 className="text-3xl font-semibold tracking-tight text-ink">Ask BusinessPulse</h1>
        <span className="mono-label inline-flex items-center gap-1.5 rounded border border-dashed border-line2 px-2 py-0.5 text-ink2"><i className="h-1.5 w-1.5 rounded-full bg-primary" /> Sample data</span>
      </div>
      <p className="mb-5 mt-1 text-sm text-ink2">Ask questions in plain English. No SQL needed.</p>
      <div className="mb-5"><SampleSwitcher value={ds.id} onChange={onDatasetChange} /></div>
      <DemoChat key={`${ds.id}-${question?.n ?? 0}`} ds={ds} initialQuestion={question?.q} bodyClass="h-[calc(100svh-36rem)] min-h-[16rem]" />
    </div>
  )
}
