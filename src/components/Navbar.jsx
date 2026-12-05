import { LogOut } from 'lucide-react'
import Logo from './Logo'

function NavLink({ active, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-current={active ? 'page' : undefined}
      className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
        active ? 'bg-white/10 text-white' : 'text-zinc-400 hover:bg-white/5 hover:text-zinc-100'
      }`}
    >
      {children}
    </button>
  )
}

export default function Navbar({ page, user, onNavigate, onOpenAuth, onLogout }) {
  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-zinc-950/70 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-2 sm:gap-6">
          <Logo onClick={() => onNavigate('home')} />
          <nav className="flex items-center gap-1" aria-label="Primary">
            <NavLink active={page === 'home'} onClick={() => onNavigate('home')}>Home</NavLink>
            <NavLink active={page === 'demo'} onClick={() => onNavigate('demo')}>Demo</NavLink>
            {user && (
              <NavLink active={page === 'upload'} onClick={() => onNavigate('upload')}>Upload Data</NavLink>
            )}
          </nav>
        </div>

        <div className="flex items-center gap-2">
          {user ? (
            <>
              <span className="hidden text-sm text-zinc-400 md:inline">
                Welcome, <span className="font-medium text-zinc-100">{user.name}</span>
              </span>
              <button
                type="button"
                onClick={onLogout}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-sm font-medium text-zinc-200 transition hover:bg-white/10"
              >
                <LogOut className="h-4 w-4" /> Logout
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => onOpenAuth('login')}
                className="rounded-lg px-3 py-1.5 text-sm font-medium text-zinc-300 transition hover:bg-white/5 hover:text-white"
              >
                Login
              </button>
              <button
                type="button"
                onClick={() => onOpenAuth('signup')}
                className="rounded-lg bg-crimson-500 px-3.5 py-1.5 text-sm font-semibold text-white shadow-lg shadow-crimson-500/25 transition hover:bg-crimson-400"
              >
                Sign Up
              </button>
            </>
          )}
        </div>
      </div>
    </header>
  )
}
