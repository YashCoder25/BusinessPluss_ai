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
    <div role="status" aria-live="polite" className="absolute inset-0 z-10 grid place-items-center rounded-lg bg-surface/95 p-6 backdrop-blur-sm">
      <div className="w-full max-w-sm text-center">
        <div className="mx-auto mb-5 grid h-14 w-14 place-items-center rounded-lg border border-line bg-surface2">
          <Loader2 className="h-6 w-6 animate-spin text-primary" />
        </div>
        <p key={step} className="animate-fade-up text-base font-semibold text-ink">{STEPS[step].text}</p>
        <p className="mono-label mt-1 truncate text-ink3">{fileName}</p>
        <div className="mt-6 h-2 overflow-hidden rounded-full bg-hover">
          <div
            className="relative h-full animate-pulse-bar overflow-hidden rounded-full grad-x"
            style={{ width: `${progress}%`, transition: `width ${ANALYSIS_MS}ms linear` }}
          >
            <span className="absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-white/50 to-transparent" style={{ animation: 'sheen 1.1s linear infinite' }} />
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
      <p className="mono-label text-ink3">Workspace / Upload Data</p>
      <h1 className="mt-1 text-3xl font-semibold tracking-tight text-ink">Upload Data</h1>
      <p className="mb-8 mt-1 text-sm text-ink2">Upload a CSV export or SQL dump to run automated business analytics.</p>

      {toast && (
        <div role="status" className="mb-5 flex animate-fade-up items-start gap-3 rounded-lg border border-good/30 bg-good-bg px-4 py-3 text-sm text-good">
          <CheckCircle2 className="mt-0.5 h-4.5 w-4.5 shrink-0" />
          <p className="flex-1">Analysis complete! Your file has been queued and processed.</p>
          <button type="button" onClick={() => setToast(false)} aria-label="Dismiss" className="text-good/70 hover:text-good">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      <div className="card relative p-5 sm:p-6"><span className="grad-x absolute inset-x-0 top-0 h-0.5 rounded-t-[8px]" />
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
          className={`cursor-pointer rounded-lg border-2 border-dashed px-6 py-12 text-center transition ${
            dragging ? 'border-primary bg-warn-bg' : 'border-line2 bg-surface2 hover:border-primary hover:bg-hover'
          }`}
        >
          <UploadCloud className={`mx-auto h-10 w-10 ${dragging ? 'text-primary' : 'text-ink3'}`} />
          <p className="mt-3 text-sm font-medium text-ink">Drag &amp; drop your file here, or <span className="text-primary underline underline-offset-2">browse</span></p>
          <p className="mono-label mt-1.5 text-ink3">Supports .csv and .sql files only</p>
          <input ref={inputRef} type="file" accept=".csv,.sql" className="hidden" onChange={(e) => pick(e.target.files?.[0])} />
        </div>

        {error && <p role="alert" className="mt-3 text-sm text-bad">{error}</p>}

        {file && (
          <div className="mt-4 flex items-center gap-3 rounded-md border border-line bg-surface2 px-4 py-3">
            <FileText className="h-5 w-5 shrink-0 text-primary" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-ink">{file.name}</p>
              <p className="font-mono text-xs text-ink3">{formatSize(file.size)}</p>
            </div>
            <button type="button" onClick={clear} aria-label="Remove file" className="rounded-md p-1 text-ink3 transition hover:bg-hover hover:text-ink">
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        <button
          type="button"
          onClick={analyze}
          disabled={!file || analyzing}
          className="btn btn-primary mt-5 w-full !py-3"
        >
          Analyze File
        </button>
      </div>
    </div>
  )
}
