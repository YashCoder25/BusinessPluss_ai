import { useEffect, useRef, useState } from 'react'
import { UploadCloud, FileText, X, CheckCircle2, Loader2 } from 'lucide-react'
import { getTemplates, uploadFile } from '../api'

const ALLOWED = ['.csv', '.sql']
const MAX_FILE_SIZE = 50 * 1024 * 1024

const formatSize = (bytes) => {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / 1024 / 1024).toFixed(2)} MB`
}
const isAllowed = (f) => ALLOWED.some((ext) => f.name.toLowerCase().endsWith(ext))

function UploadingOverlay({ fileName }) {
  return (
    <div role="status" aria-live="polite" className="absolute inset-0 z-10 grid place-items-center rounded-lg bg-surface/95 p-6 backdrop-blur-sm">
      <div className="w-full max-w-sm text-center">
        <div className="mx-auto mb-5 grid h-14 w-14 place-items-center rounded-lg border border-line bg-surface2">
          <Loader2 className="h-6 w-6 animate-spin text-primary" />
        </div>
        <p className="text-base font-semibold text-ink">Saving your file...</p>
        <p className="mono-label mt-1 truncate text-ink3">{fileName}</p>
      </div>
    </div>
  )
}

export default function Upload({ token, onUploaded }) {
  const [templates, setTemplates] = useState([])
  const [type, setType] = useState('')
  const [file, setFile] = useState(null)
  const [error, setError] = useState('')
  const [dragging, setDragging] = useState(false)
  const [saving, setSaving] = useState(false)
  const [toast, setToast] = useState('')
  const inputRef = useRef(null)

  useEffect(() => {
    getTemplates().then(setTemplates).catch((e) => setError(e.message))
  }, [])

  const pick = (f) => {
    if (!f) return
    if (!isAllowed(f)) {
      setFile(null)
      setError('Unsupported file type. Please upload a .csv or .sql file.')
      return
    }
    if (f.size > MAX_FILE_SIZE) {
      setFile(null)
      setError('File size must not exceed 50 MB.')
      return
    }
    setError('')
    setToast('')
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
    if (saving) return
    pick(e.dataTransfer.files?.[0])
  }

  const saveFile = async () => {
    if (!file) return
    setError('')
    setToast('')
    setSaving(true)
    try {
      const saved = await uploadFile(file, token, type)
      clear()
      if (saved.dataset_id) return onUploaded(saved.dataset_id, saved.template_warnings)
      setToast(`${saved.template_warnings.join(' ')} Saved as ${saved.stored_filename} (${saved.file_path}).`)
    } catch (e) {
      setError(e.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6 sm:py-16">
      <p className="mono-label text-ink3">Workspace / Upload Data</p>
      <h1 className="mt-1 text-3xl font-semibold tracking-tight text-ink">Upload Data</h1>
      <p className="mb-8 mt-1 text-sm text-ink2">Upload a CSV export or SQL dump. Files are saved with your company and username.</p>

      {toast && (
        <div role="status" className="mb-5 flex animate-fade-up items-start gap-3 rounded-lg border border-good/30 bg-good-bg px-4 py-3 text-sm text-good">
          <CheckCircle2 className="mt-0.5 h-4.5 w-4.5 shrink-0" />
          <p className="flex-1">{toast}</p>
          <button type="button" onClick={() => setToast('')} aria-label="Dismiss" className="text-good/70 hover:text-good">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      <div className="card relative p-5 sm:p-6"><span className="grad-x absolute inset-x-0 top-0 h-0.5 rounded-t-[8px]" />
        {saving && <UploadingOverlay fileName={file?.name} />}

        <label className="mb-4 block text-sm font-medium text-ink">
          What is this data about?
          <select value={type} onChange={(e) => setType(e.target.value)} disabled={saving} className="field mt-1.5 w-full">
            <option value="" disabled>Choose one...</option>
            {templates.map((t) => <option key={t.id} value={t.id}>{t.label}</option>)}
            <option value="other">Other</option>
          </select>
        </label>

        <div
          onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          onClick={() => !saving && inputRef.current?.click()}
          onKeyDown={(e) => !saving && (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), inputRef.current?.click())}
          role="button"
          tabIndex={0}
          aria-label="Choose or drop a .csv or .sql file"
          className={`cursor-pointer rounded-lg border-2 border-dashed px-6 py-12 text-center transition ${
            dragging ? 'border-primary bg-warn-bg' : 'border-line2 bg-surface2 hover:border-primary hover:bg-hover'
          }`}
        >
          <UploadCloud className={`mx-auto h-10 w-10 ${dragging ? 'text-primary' : 'text-ink3'}`} />
          <p className="mt-3 text-sm font-medium text-ink">Drag &amp; drop your file here, or <span className="text-primary underline underline-offset-2">browse</span></p>
          <p className="mono-label mt-1.5 text-ink3">CSV and SQL files only · up to 50 MB</p>
          <input ref={inputRef} type="file" accept=".csv,.sql" className="hidden" disabled={saving} onChange={(e) => pick(e.target.files?.[0])} />
        </div>

        {error && <p role="alert" className="mt-3 text-sm text-bad">{error}</p>}

        {file && (
          <div className="mt-4 flex items-center gap-3 rounded-md border border-line bg-surface2 px-4 py-3">
            <FileText className="h-5 w-5 shrink-0 text-primary" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-ink">{file.name}</p>
              <p className="font-mono text-xs text-ink3">{formatSize(file.size)}</p>
            </div>
            <button type="button" onClick={clear} disabled={saving} aria-label="Remove file" className="rounded-md p-1 text-ink3 transition hover:bg-hover hover:text-ink">
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        <button
          type="button"
          onClick={saveFile}
          disabled={!file || !type || saving}
          className="btn btn-primary mt-5 w-full !py-3"
        >
          {saving ? 'Saving file...' : 'Upload file'}
        </button>
      </div>
    </div>
  )
}
