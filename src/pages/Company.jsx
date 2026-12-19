import { useEffect, useState } from 'react'
import { Building2, Database, Loader2, Mail, RefreshCw, User, AlertCircle, CalendarClock } from 'lucide-react'
import { fetchMe } from '../api'

function Row({ icon, label, value, mono }) {
  const Icon = icon
  return (
    <div className="flex items-center gap-4 border-b border-line px-5 py-4 last:border-b-0">
      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-md border border-line bg-surface2 text-ink2"><Icon className="h-4 w-4" /></span>
      <div className="min-w-0">
        <p className="mono-label text-ink3">{label}</p>
        <p className={`truncate text-[15px] text-ink ${mono ? 'font-mono' : 'font-medium'}`}>{value}</p>
      </div>
    </div>
  )
}

// Shows the company record read live from PostgreSQL.
export default function Company({ token }) {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [n, setN] = useState(0)

  useEffect(() => {
    let off = false
    fetchMe(token)
      .then((d) => { if (!off) { setData(d); setError('') } })
      .catch((e) => { if (!off) setError(e.message) })
      .finally(() => { if (!off) setLoading(false) })
    return () => { off = true }
  }, [token, n])

  const refresh = () => { setLoading(true); setN((v) => v + 1) }

  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-8 sm:px-6 sm:py-12">
      <div className="mb-6 flex items-end justify-between gap-4">
        <div>
          <p className="mono-label text-ink3">Account</p>
          <h1 className="text-2xl font-semibold tracking-tight text-ink">Company profile</h1>
          <p className="mt-1 text-sm text-ink2">Stored in your PostgreSQL database and read back live.</p>
        </div>
        <button type="button" onClick={refresh} disabled={loading} className="btn btn-outline !px-3 !py-1.5">
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} /><span className="hidden sm:inline">Refresh</span>
        </button>
      </div>

      {error && (
        <div role="alert" className="flex items-center gap-2 rounded-md border border-bad/30 bg-bad-bg px-3 py-2 text-sm text-bad">
          <AlertCircle className="h-4 w-4 shrink-0" /> {error}
        </div>
      )}

      {loading && !data && <div className="grid place-items-center py-16"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>}

      {data && (
        <div className="card relative overflow-hidden">
          <span className="grad-x absolute inset-x-0 top-0 h-0.5" />
          <Row icon={Building2} label="Company name" value={data.company_name} />
          <Row icon={User} label="Username" value={data.username} />
          <Row icon={Mail} label="Email" value={data.email} />
          <Row icon={Database} label="Postgres table" value={data.table_name} mono />
          <Row icon={CalendarClock} label="Registered" value={new Date(data.created_at).toLocaleString()} />
        </div>
      )}
    </div>
  )
}
