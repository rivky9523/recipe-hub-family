import { useState } from 'react'
import { login, register, API_URL } from '../api'
import { saveToken } from '../auth'
import { useLang } from '../i18n.jsx'
import LanguageSelect from '../components/LanguageSelect'

export default function Login({ onLogin, showToast, theme, onToggleTheme }) {
  const { t } = useLang()
  const [mode, setMode] = useState('login') // 'login' | 'register'
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [slow, setSlow] = useState(false) // השרת מתעורר (ענן חינמי)

  const isRegister = mode === 'register'

  const submit = async (e) => {
    e.preventDefault()
    if (!username.trim() || !password.trim()) return
    setLoading(true)
    const slowTimer = setTimeout(() => setSlow(true), 4000)
    try {
      const token = isRegister
        ? await register(username, password)
        : await login(username, password)
      saveToken(token)
      if (isRegister) showToast(t('toast.accountCreated'), 'success')
      onLogin()
    } catch (err) {
      if (isRegister && err.response?.status === 409) {
        showToast(t('toast.usernameTaken'), 'error')
      } else if (isRegister) {
        showToast(t('toast.registrationFailed'), 'error')
      } else {
        showToast(t('toast.loginFailed'), 'error')
      }
    } finally {
      clearTimeout(slowTimer)
      setSlow(false)
      setLoading(false)
    }
  }

  const fillDemo = (u, p) => {
    setMode('login')
    setUsername(u)
    setPassword(p)
  }

  return (
    <div className="login-screen">
      <div className="login-corner">
        <LanguageSelect />
        <button className="btn-icon" onClick={onToggleTheme} title={t('nav.toggleTheme')} aria-label={t('nav.toggleTheme')}>
          {theme === 'dark' ? '☀️' : '🌙'}
        </button>
      </div>
      <div className="login-card">
        <div className="login-logo">🍳</div>
        <h1>Recipe Hub</h1>
        <p className="login-sub">{isRegister ? t('register.subtitle') : t('login.subtitle')}</p>

        <form onSubmit={submit}>
          <label>{t('field.username')}</label>
          <input
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder={isRegister ? '' : 'admin'}
            autoFocus
          />
          <label>{t('field.password')}</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
          />
          <button className="btn-primary" type="submit" disabled={loading}>
            {loading ? t('action.pleaseWait') : isRegister ? t('action.createAccount') : t('action.signIn')}
          </button>
        </form>
        {slow && <p className="wake-note">☕ {t('login.wakingUp')}</p>}

        <div className="switch-mode">
          {isRegister ? (
            <>{t('login.haveAccount')} <button onClick={() => setMode('login')}>{t('login.signinLink')}</button></>
          ) : (
            <>{t('login.newHere')} <button onClick={() => setMode('register')}>{t('login.registerLink')}</button></>
          )}
        </div>

        {/* בענן אין משתמשי דוגמה — מציגים את התיבה רק בהרצה מקומית */}
        {!isRegister && !API_URL && (
          <div className="demo-box">
            <span>{t('login.demoAccounts')}</span>
            <button onClick={() => fillDemo('admin', 'admin123')}>👑 admin / admin123</button>
            <button onClick={() => fillDemo('user', 'user123')}>👤 user / user123</button>
          </div>
        )}
      </div>
    </div>
  )
}
