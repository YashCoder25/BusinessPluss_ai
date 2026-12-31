import { useCallback, useEffect, useState } from 'react'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import AppShell from './components/AppShell'
import AuthModal from './components/AuthModal'
import Home from './pages/Home'
import Demo from './pages/Demo'
import Ask from './pages/Ask'
import Dashboard from './pages/Dashboard'
import Upload from './pages/Upload'
import Company from './pages/Company'
import { fetchMe, getToken, setToken, toUser } from './api'
import { DEFAULT_DATASET, getDataset } from './data/demo'

export default function App() {
  const [page, setPage] = useState(() => (new URLSearchParams(window.location.search).has('dataset') && getToken() ? 'dashboard' : 'home'))
  const [uploaded, setUploaded] = useState(() => ({ id: new URLSearchParams(window.location.search).get('dataset'), warnings: [] }))
  const [user, setUser] = useState(null)
  const [token, setTokenState] = useState(getToken)
  const [authMode, setAuthMode] = useState(null) // null | 'login' | 'signup'
  const [datasetId, setDatasetId] = useState(DEFAULT_DATASET)
  const ds = getDataset(datasetId)
  const [question, setQuestion] = useState(null) // { q, n } handed to the Ask page
  const [theme, setTheme] = useState(() => {
    try { return localStorage.getItem('bp-theme') === 'dark' ? 'dark' : 'light' } catch { return 'light' }
  })

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    try { localStorage.setItem('bp-theme', theme) } catch { /* storage unavailable */ }
  }, [theme])

  // Restore the session after a page refresh by asking the backend who we are.
  useEffect(() => {
    const t = getToken()
    if (!t) return
    fetchMe(t).then((c) => setUser(toUser(c))).catch(() => { setToken(null); setTokenState(null) })
  }, [])

  const navigate = useCallback(
    (target) => {
      // Upload is protected: logged-out users get the login modal instead.
      if (['upload', 'company', 'dashboard'].includes(target) && !user) {
        setAuthMode('login')
        return
      }
      setPage(target)
      window.scrollTo({ top: 0 })
    },
    [user],
  )

  const ask = useCallback((q) => {
    setQuestion((prev) => ({ q, n: (prev?.n ?? 0) + 1 }))
    setPage('ask')
    window.scrollTo({ top: 0 })
  }, [])

  const handleAuthSuccess = (u, t) => {
    setToken(t)
    setTokenState(t)
    setUser(u)
    setAuthMode(null)
    setPage('upload')
    window.scrollTo({ top: 0 })
  }

  const handleLogout = () => {
    setToken(null)
    setTokenState(null)
    setUser(null)
    setPage('home')
    setUploaded({ id: null, warnings: [] })
    window.history.replaceState(null, '', window.location.pathname)
  }

  const closeAuth = useCallback(() => setAuthMode(null), [])
  const toggleTheme = () => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))

  // Guard in case state ever lands on upload while logged out.
  const view = ['upload', 'company', 'dashboard'].includes(page) && !user ? 'home' : page

  return (
    <>
      {view === 'home' ? (
        <div className="flex min-h-screen flex-col bg-bg text-ink">
          <Navbar page={view} user={user} theme={theme} onToggleTheme={toggleTheme} onNavigate={navigate} onOpenAuth={setAuthMode} onLogout={handleLogout} />
          <main className="flex-1"><Home onNavigate={navigate} onOpenAuth={setAuthMode} /></main>
          <Footer />
        </div>
      ) : (
        <AppShell ds={ds} page={view} user={user} theme={theme} onToggleTheme={toggleTheme} onNavigate={navigate} onOpenAuth={setAuthMode} onLogout={handleLogout} onAsk={ask}>
          {view === 'demo' && <Demo ds={ds} onDatasetChange={setDatasetId} user={user} onAsk={ask} onNavigate={navigate} onOpenAuth={setAuthMode} />}
          {view === 'ask' && <Ask ds={ds} onDatasetChange={setDatasetId} question={question} />}
          {view === 'upload' && <Upload token={token} onUploaded={(id, warnings) => {
            setUploaded({ id, warnings })
            window.history.replaceState(null, '', `?dataset=${id}`)
            navigate('dashboard')
          }} />}
          {view === 'dashboard' && <Dashboard token={token} initialId={uploaded.id} notice={uploaded.warnings} onDismiss={() => setUploaded((u) => ({ ...u, warnings: [] }))} onUpload={() => navigate('upload')} />}
          {view === 'company' && <Company token={token} />}
        </AppShell>
      )}
      {authMode && <AuthModal mode={authMode} onModeChange={setAuthMode} onClose={closeAuth} onSuccess={handleAuthSuccess} />}
    </>
  )
}
