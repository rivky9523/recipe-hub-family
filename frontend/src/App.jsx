import { useState, useEffect, useCallback } from 'react'
import { getCurrentUser, clearToken, isSessionExpired } from './auth'
import { wakeUpServer } from './api'
import { useLang } from './i18n.jsx'
import Login from './pages/Login'
import Recipes from './pages/Recipes'
import Toast from './components/Toast'

export default function App() {
  const { t } = useLang()
  const [user, setUser] = useState(() => getCurrentUser())
  const [toasts, setToasts] = useState([])
  const [theme, setTheme] = useState(() => localStorage.getItem('recipe_hub_theme') || 'light')

  useEffect(() => { wakeUpServer() }, [])

  // החלת ה-theme על כל המסמך + שמירה
  useEffect(() => {
    document.documentElement.dataset.theme = theme
    localStorage.setItem('recipe_hub_theme', theme)
  }, [theme])

  const toggleTheme = useCallback(() => {
    setTheme((t) => (t === 'light' ? 'dark' : 'light'))
  }, [])

  const showToast = useCallback((message, type = 'info') => {
    const id = Math.random().toString(36).slice(2)
    setToasts((t) => [...t, { id, message, type }])
    setTimeout(() => {
      setToasts((t) => t.filter((x) => x.id !== id))
    }, 3500)
  }, [])

  useEffect(() => {
    const handler = () => {
      setUser(null)
      showToast(t('toast.sessionExpired'), 'error')
    }
    // כשחוזרים ללשונית שנשארה פתוחה, בודקים אם החיבור פג בינתיים
    const check = () => {
      if (document.visibilityState === 'visible' && isSessionExpired()) {
        clearToken()
        handler()
      }
    }
    window.addEventListener('auth-expired', handler)
    document.addEventListener('visibilitychange', check)
    return () => {
      window.removeEventListener('auth-expired', handler)
      document.removeEventListener('visibilitychange', check)
    }
  }, [showToast, t])

  const handleLogin = () => {
    setUser(getCurrentUser())
    showToast(t('toast.welcome'), 'success')
  }

  const handleLogout = () => {
    clearToken()
    setUser(null)
    showToast(t('toast.loggedOut'), 'info')
  }

  return (
    <>
      {user ? (
        <Recipes
          user={user}
          onLogout={handleLogout}
          showToast={showToast}
          theme={theme}
          onToggleTheme={toggleTheme}
        />
      ) : (
        <Login onLogin={handleLogin} showToast={showToast} theme={theme} onToggleTheme={toggleTheme} />
      )}
      <div className="toast-stack">
        {toasts.map((t) => (
          <Toast key={t.id} message={t.message} type={t.type} />
        ))}
      </div>
    </>
  )
}
