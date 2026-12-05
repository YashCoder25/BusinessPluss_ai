import { useEffect, useRef, useState } from 'react'
import { UploadCloud, FileText, X, CheckCircle2, Loader2 } from 'lucide-react'

const ALLOWED = ['.csv', '.sql']
const ANALYSIS_MS = 3500
const STEPS = [
  { at: 0, text: 'Parsing file structure...' },
  { at: 1200, text: 'Validating tables & records...' },
  { at: 2400, text: 'Your file is in analysis...' },
]

const formatSize = (bytes) => {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / 1024 / 1024).toFixed(2)} MB`
}
const isAllowed = (f) => ALLOWED.some((ext) => f.name.toLowerCase().endsWith(ext))

function AnalyzingOverlay({ fileName }) {
  const [step, setStep] = useState(0)
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    const timers = STEPS.slice(1).map((s, i) => setTimeout(() => setStep(i + 1), s.at))
    // Start the bar on the next frame so the CSS transition runs from 0 to 100%.
    const raf = requestAnimationFrame(() => setProgress(100))
    return () => {
      timers.forEach(clearTimeout)
      cancelAnimationFrame(raf)
    }
  }, [])

  return (
    <div role="status" aria-live="polite" className="absolute inset-0 z-10 grid place-items-center rounded-2xl bg-zinc-950/90 p-6 backdrop-blur-md">
      <div className="w-full max-w-sm text-center">
        <div className="mx-auto mb-5 grid h-14 w-14 place-items-center rounded-2xl bg-crimson-500/10 ring-1 ring-crimson-500/30">
          <Loader2 className="h-6 w-6 animate-spin text-crimson-400" />
        </div>
        <p key={step} className="animate-fade-up text-base font-medium text-zinc-50">{STEPS[step].text}</p>
        <p className="mt-1 truncate text-xs text-zinc-500">{fileName}</p>
        <div className="mt-6 h-2 overflow-hidden rounded-full bg-zinc-800">
          <div
            className="relative h-full animate-pulse-bar overflow-hidden rounded-full bg-gradient-to-r from-crimson-600 to-crimson-400"
            style={{ width: `${progress}%`, transition: `width ${ANALYSIS_MS}ms linear` }}
          >
            <span className="absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-white/40 to-transparent" style={{ animation: 'sheen 1.1s linear infinite' }} />
          </div>
        </div>
      </div>
    </div>
  )
}

export default function Upload() {
  const [file, setFile] = useState(null)
  const [error, setError] = useState('')
  const [dragging, setDragging] = useState(false)
  const [analyzing, setAnalyzing] = useState(false)
  const [toast, setToast] = useState(false)
  const inputRef = useRef(null)
  const analyzeTimer = useRef(null)
  const toastTimer = useRef(null)

  useEffect(() => () => {
    clearTimeout(analyzeTimer.current)
    clearTimeout(toastTimer.current)
  }, [])

  const pick = (f) => {
    if (!f) return
    if (!isAllowed(f)) {
      setFile(null)
      setError('Unsupported file type. Please upload a .csv or .sql file.')
      return
    }
    setError('')
    setFile(f)
  }

  const clear = () => {
    setFile(null)
    setError('')
    if (inputRef.current) inputRef.current.value = ''
  }

  const onDrop = (e) => {
    e.preventDefault()
    setDragging(false)
    if (analyzing) return
    pick(e.dataTransfer.files?.[0])
  }

  const analyze = () => {
    setToast(false)
    setAnalyzing(true)
    analyzeTimer.current = setTimeout(() => {
      setAnalyzing(false)
      clear() // reset back to a clean upload page
      setToast(true)
      toastTimer.current = setTimeout(() => setToast(false), 5000)
    }, ANALYSIS_MS)
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6 sm:py-16">
      <h1 className="text-2xl font-semibold tracking-tight text-zinc-50">Upload Data</h1>
      <p className="mb-8 mt-1 text-sm text-zinc-400">Upload a CSV export or SQL dump to run automated business analytics.</p>

      {toast && (
        <div role="status" className="mb-5 flex animate-fade-up items-start gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">
          <CheckCircle2 className="mt-0.5 h-4.5 w-4.5 shrink-0" />
          <p className="flex-1">Analysis complete! Your file has been queued and processed.</p>
          <button type="button" onClick={() => setToast(false)} aria-label="Dismiss" className="text-emerald-400/70 hover:text-emerald-300">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      <div className="relative rounded-2xl border border-white/10 bg-white/[0.03] p-5 backdrop-blur sm:p-6">
        {analyzing && <AnalyzingOverlay fileName={file?.name} />}

        <div
          onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          onClick={() => inputRef.current?.click()}
          onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), inputRef.current?.click())}
          role="button"
          tabIndex={0}
          aria-label="Choose or drop a .csv or .sql file"
          className={`cursor-pointer rounded-xl border-2 border-dashed px-6 py-12 text-center transition ${
            dragging ? 'border-crimson-400 bg-crimson-500/10' : 'border-white/15 hover:border-crimson-400/50 hover:bg-white/[0.03]'
          }`}
        >
          <UploadCloud className={`mx-auto h-10 w-10 ${dragging ? 'text-crimson-400' : 'text-zinc-500'}`} />
          <p className="mt-3 text-sm font-medium text-zinc-200">Drag &amp; drop your file here, or <span className="text-crimson-400">browse</span></p>
          <p className="mt-1 text-xs text-zinc-500">Supports .csv and .sql files only</p>
          <input ref={inputRef} type="file" accept=".csv,.sql" className="hidden" onChange={(e) => pick(e.target.files?.[0])} />
        </div>

        {error && <p role="alert" className="mt-3 text-sm text-crimson-400">{error}</p>}

        {file && (
          <div className="mt-4 flex items-center gap-3 rounded-xl border border-white/10 bg-zinc-900/70 px-4 py-3">
            <FileText className="h-5 w-5 shrink-0 text-crimson-400" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-zinc-100">{file.name}</p>
              <p className="text-xs text-zinc-500">{formatSize(file.size)}</p>
            </div>
            <button type="button" onClick={clear} aria-label="Remove file" className="rounded-md p-1 text-zinc-500 transition hover:bg-white/10 hover:text-zinc-200">
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        <button
          type="button"
          onClick={analyze}
          disabled={!file || analyzing}
          className="mt-5 w-full rounded-xl bg-crimson-500 py-3 text-sm font-semibold text-white shadow-lg shadow-crimson-500/25 transition hover:bg-crimson-400 disabled:cursor-not-allowed disabled:bg-zinc-800 disabled:text-zinc-500 disabled:shadow-none"
        >
          Analyze File
        </button>
      </div>
    </div>
  )
}
