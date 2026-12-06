import { LogOut, Moon, Sun } from 'lucide-react'
import Logo from './Logo'

function NavLink({ active, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-current={active ? 'page' : undefined}
      className={`relative px-2.5 py-2 text-sm font-medium transition-colors sm:px-3 ${active ? 'text-ink' : 'text-ink2 hover:text-ink'}`}
    >
      {children}
      {active && <span className="grad-x absolute inset-x-2.5 -bottom-[13px] h-0.5 sm:inset-x-3" />}
    </button>
  )
}

export default function Navbar({ page, user, theme, onToggleTheme, onNavigate, onOpenAuth, onLogout }) {
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-bg/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-3 px-[var(--pad)]">
        <div className="flex min-w-0 items-center gap-2 sm:gap-6">
          <Logo onClick={() => onNavigate('home')} />
          <nav className="flex items-center" aria-label="Primary">
            <NavLink active={page === 'home'} onClick={() => onNavigate('home')}>Home</NavLink>
            <NavLink active={page === 'demo'} onClick={() => onNavigate('demo')}>Demo</NavLink>
            {user && <NavLink active={page === 'upload'} onClick={() => onNavigate('upload')}>Upload Data</NavLink>}
          </nav>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            className="btn btn-ghost !px-2 !py-2"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
          {user ? (
            <>
              <span className="hidden text-sm text-ink2 md:inline">
                Welcome, <span className="font-semibold text-ink">{user.name}</span>
              </span>
              <button type="button" onClick={onLogout} className="btn btn-outline !px-3 !py-1.5">
                <LogOut className="h-4 w-4" /> <span className="hidden sm:inline">Logout</span>
              </button>
            </>
          ) : (
            <>
              <button type="button" onClick={() => onOpenAuth('login')} className="btn btn-ghost !px-3 !py-1.5">Login</button>
              <button type="button" onClick={() => onOpenAuth('signup')} className="btn btn-dark !px-3.5 !py-1.5">Sign Up</button>
            </>
          )}
        </div>
      </div>
    </header>
  )
}
