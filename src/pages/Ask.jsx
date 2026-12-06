import DemoChat from '../components/DemoChat'

export default function Ask({ question }) {
  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <p className="mono-label text-ink3">Workspace / Ask BusinessPulse</p>
      <div className="mt-1 flex flex-wrap items-center gap-3">
        <h1 className="text-3xl font-semibold tracking-tight text-ink">Ask BusinessPulse</h1>
        <span className="mono-label inline-flex items-center gap-1.5 rounded border border-dashed border-line2 px-2 py-0.5 text-ink2"><i className="h-1.5 w-1.5 rounded-full bg-primary" /> Sample data</span>
      </div>
      <p className="mb-6 mt-1 text-sm text-ink2">Ask questions about NovaCore Technologies in plain English. No SQL needed.</p>
      <DemoChat key={question?.n ?? 0} initialQuestion={question?.q} bodyClass="h-[calc(100svh-29rem)] min-h-[16rem]" />
    </div>
  )
}
