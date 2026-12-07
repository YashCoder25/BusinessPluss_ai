import { useCallback, useEffect, useState } from 'react'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import AppShell from './components/AppShell'
import AuthModal from './components/AuthModal'
import Home from './pages/Home'
import Demo from './pages/Demo'
import Ask from './pages/Ask'
import Upload from './pages/Upload'
import { DEFAULT_DATASET, getDataset } from './data/demo'

export default function App() {
  const [page, setPage] = useState('home') // 'home' | 'demo' | 'ask' | 'upload'
  const [user, setUser] = useState(null)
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

  const navigate = useCallback(
    (target) => {
      // Upload is protected: logged-out users get the login modal instead.
      if (target === 'upload' && !user) {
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

  const handleAuthSuccess = (u) => {
    setUser(u)
    setAuthMode(null)
    setPage('upload')
    window.scrollTo({ top: 0 })
  }

  const handleLogout = () => {
    setUser(null)
    setPage('home')
  }

  const closeAuth = useCallback(() => setAuthMode(null), [])
  const toggleTheme = () => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))

  // Guard in case state ever lands on upload while logged out.
  const view = page === 'upload' && !user ? 'home' : page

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
          {view === 'upload' && <Upload />}
        </AppShell>
      )}
      {authMode && <AuthModal mode={authMode} onModeChange={setAuthMode} onClose={closeAuth} onSuccess={handleAuthSuccess} />}
    </>
  )
}
