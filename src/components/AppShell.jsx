import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, Building2, LayoutDashboard, LogOut, Menu, MessageSquareText, Moon, Search, Sun, Upload, X } from 'lucide-react'
import { Mark } from './Logo'

const NAV = [
  { section: 'Overview', items: [{ id: 'demo', label: 'Dashboard', icon: LayoutDashboard }] },
  { section: 'Assistant', items: [{ id: 'ask', label: 'Ask BusinessPulse', icon: MessageSquareText }] },
  { section: 'Data', items: [{ id: 'upload', label: 'Upload Data', icon: Upload, auth: true }] },
  { section: 'Account', items: [{ id: 'company', label: 'Company Profile', icon: Building2, auth: true }] },
]
const TITLES = { demo: 'Dashboard', ask: 'Ask BusinessPulse', upload: 'Upload Data', company: 'Company Profile', dashboard: 'Dashboard' }

const initials = (name = '') => name.slice(0, 2).toUpperCase() || 'U'

function SidebarContent({ ds, page, user, onNavigate, onOpenAuth, onClose }) {
  const go = (id) => { onNavigate(id); onClose?.() }
  return (
    <div className="flex h-full flex-col bg-[#161619] text-[#b9b6b0]">
      <div className="flex h-16 items-center justify-between px-4">
        <button type="button" onClick={() => go('home')} className="flex items-center gap-2.5 rounded-md" aria-label="BusinessPulse AI home">
          <Mark size={30} />
          <span className="text-[16px] font-semibold tracking-tight text-white">BusinessPulse AI</span>
        </button>
        {onClose && <button type="button" onClick={onClose} aria-label="Close menu" className="rounded p-1 text-[#8d8a85] hover:text-white"><X className="h-5 w-5" /></button>}
      </div>

      <div className="mx-3 mb-3 flex items-center gap-2.5 rounded-lg border border-[#2c2c32] px-2.5 py-2">
        <span className="grad-x grid h-7 w-7 place-items-center rounded-md text-xs font-bold text-[#141414]">{(user && page !== 'demo' ? user.company : ds.company)[0]}</span>
        <div className="min-w-0 leading-tight">
          <p className="truncate text-sm font-medium text-white">{user && page !== 'demo' ? user.company : ds.company}</p>
          <p className="mono-label text-[#8d8a85]">{user && page !== 'demo' ? 'Your workspace' : 'Demo workspace'}</p>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 pb-3" aria-label="Workspace">
        {NAV.map((g) => {
          const items = g.items.filter((i) => !i.auth || user)
          if (!items.length) return null
          return (
            <div key={g.section} className="mt-4 first:mt-1">
              <p className="mono-label mb-1.5 px-2 text-[#77746f]">{g.section}</p>
              {items.map(({ id, label, icon }) => {
                const Icon = icon
                const target = id === 'demo' && user ? 'dashboard' : id
                const active = page === target
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => go(target)}
                    aria-current={active ? 'page' : undefined}
                    className={`flex w-full items-center gap-3 rounded-md px-2.5 py-2 text-[14px] font-medium transition ${active ? 'bg-[#28282e] text-white' : 'hover:bg-[#202025] hover:text-white'}`}
                  >
                    <Icon className={`h-[18px] w-[18px] ${active ? 'text-primary' : ''}`} /> {label}
                  </button>
                )
              })}
            </div>
          )
        })}
        <div className="mt-4">
          <p className="mono-label mb-1.5 px-2 text-[#77746f]">Website</p>
          {user && <button type="button" onClick={() => go('demo')} className="flex w-full items-center gap-3 rounded-md px-2.5 py-2 text-[14px] font-medium hover:text-white"><LayoutDashboard className="h-[18px] w-[18px]" /> Demo dashboard</button>}
          <button type="button" onClick={() => go('home')} className="flex w-full items-center gap-3 rounded-md px-2.5 py-2 text-[14px] font-medium transition hover:bg-[#202025] hover:text-white">
            <ArrowLeft className="h-[18px] w-[18px]" /> Back to Home
          </button>
        </div>
      </nav>

      <div className="border-t border-[#2c2c32] p-3">
        {user ? (
          <div className="flex items-center gap-2.5 px-1">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-[#c9582a] text-xs font-semibold text-white">{initials(user.name)}</span>
            <div className="min-w-0 leading-tight">
              <p className="truncate text-sm font-medium text-white">{user.fullName || user.name}</p>
              <p className="truncate text-xs text-[#8d8a85]">{user.email}</p>
            </div>
          </div>
        ) : (
          <div className="px-1">
            <p className="text-sm font-medium text-white">Guest</p>
            <p className="mb-2 text-xs text-[#8d8a85]">Log in to upload your own CSV/SQL files.</p>
            <button type="button" onClick={() => { onOpenAuth('login'); onClose?.() }} className="btn btn-primary w-full !py-2 !text-[13px]">Login</button>
          </div>
        )}
      </div>
    </div>
  )
}

export default function AppShell({ ds, page, user, theme, onToggleTheme, onNavigate, onOpenAuth, onLogout, onAsk, children }) {
  const [open, setOpen] = useState(false)
  const [q, setQ] = useState('')
  const searchRef = useRef(null)

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName)) { e.preventDefault(); searchRef.current?.focus() }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const submit = (e) => {
    e.preventDefault()
    if (!q.trim()) return
    onAsk(q.trim())
    setQ('')
    searchRef.current?.blur()
  }

  return (
    <div className="min-h-screen bg-bg">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 lg:block"><SidebarContent ds={ds} page={page} user={user} onNavigate={onNavigate} onOpenAuth={onOpenAuth} /></aside>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/55" onClick={() => setOpen(false)} />
          <div className="absolute inset-y-0 left-0 w-72 max-w-[85vw]"><SidebarContent ds={ds} page={page} user={user} onNavigate={onNavigate} onOpenAuth={onOpenAuth} onClose={() => setOpen(false)} /></div>
        </div>
      )}

      <div className="flex min-h-screen flex-col lg:pl-60">
        <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-line bg-surface/90 px-4 backdrop-blur-md sm:px-6">
          <button type="button" onClick={() => setOpen(true)} aria-label="Open menu" className="rounded-md p-1.5 text-ink2 hover:bg-hover lg:hidden"><Menu className="h-5 w-5" /></button>
          <p className="hidden text-sm text-ink3 sm:block">Workspace <span className="mx-1">/</span> <span className="font-medium text-ink">{TITLES[page]}</span></p>

          <form onSubmit={submit} className="relative ml-auto min-w-0 max-w-md flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink3" />
            <input ref={searchRef} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ask a question about the business..." aria-label="Ask a question" className="field !bg-surface2 !py-2 !pl-9 !pr-9 text-sm" />
            <kbd className="pointer-events-none absolute right-2.5 top-1/2 hidden -translate-y-1/2 rounded border border-line2 px-1.5 font-mono text-[11px] text-ink3 sm:block">/</kbd>
          </form>

          {(!user || page === 'demo') && <span className="mono-label hidden items-center gap-1.5 rounded border border-dashed border-line2 px-2 py-1 text-ink2 xl:inline-flex"><i className="h-1.5 w-1.5 rounded-full bg-primary" /> Demo mode</span>}
          <button type="button" onClick={onToggleTheme} aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'} className="btn btn-ghost !px-2 !py-2">{theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}</button>
          {user ? (
            <>
              <span className="hidden text-sm text-ink2 md:inline">Welcome, <span className="font-semibold text-ink">{user.name}</span></span>
              <button type="button" onClick={onLogout} className="btn btn-outline !px-3 !py-1.5"><LogOut className="h-4 w-4" /><span className="hidden sm:inline">Logout</span></button>
            </>
          ) : (
            <>
              <button type="button" onClick={() => onOpenAuth('login')} className="btn btn-ghost !px-3 !py-1.5">Login</button>
              <button type="button" onClick={() => onOpenAuth('signup')} className="btn btn-primary !px-3 !py-1.5">Sign Up</button>
            </>
          )}
        </header>
        <main className="flex-1">{children}</main>
      </div>
    </div>
  )
}
