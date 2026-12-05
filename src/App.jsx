import { useCallback, useState } from 'react'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import AuthModal from './components/AuthModal'
import Home from './pages/Home'
import Demo from './pages/Demo'
import Upload from './pages/Upload'

export default function App() {
  const [page, setPage] = useState('home') // 'home' | 'demo' | 'upload'
  const [user, setUser] = useState(null)
  const [authMode, setAuthMode] = useState(null) // null | 'login' | 'signup'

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

  // Guard in case state ever lands on upload while logged out.
  const view = page === 'upload' && !user ? 'home' : page

  return (
    <div className="flex min-h-screen flex-col bg-zinc-950 text-zinc-200">
      <Navbar page={view} user={user} onNavigate={navigate} onOpenAuth={setAuthMode} onLogout={handleLogout} />
      <main className="flex-1">
        {view === 'home' && <Home onNavigate={navigate} onOpenAuth={setAuthMode} />}
        {view === 'demo' && <Demo />}
        {view === 'upload' && <Upload />}
      </main>
      <Footer />
      {authMode && <AuthModal mode={authMode} onModeChange={setAuthMode} onClose={closeAuth} onSuccess={handleAuthSuccess} />}
    </div>
  )
}
