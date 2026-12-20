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

  const isRegister = mode === 'register'

  const submit = async (e) => {
    e.preventDefault()
    const name = username.trim()
    if (!name || !password.trim()) return
    setLoading(true)
    try {
      const token = isRegister
        ? await register(name, password)
        : await login(name, password)
      saveToken(token)
      if (isRegister) showToast(t('toast.accountCreated'), 'success')
      onLogin()
    } catch (err) {
      const status = err.response?.status
      if (!status || status >= 500) {
        // השרת לא ענה או עוד מתעורר — זו לא סיסמה שגויה
        showToast(t('toast.serverBusy'), 'error')
      } else if (!isRegister && status === 403) {
        showToast(t('toast.accountBlocked'), 'error')
      } else if (isRegister && status === 409) {
        showToast(t('toast.usernameTaken'), 'error')
      } else if (isRegister) {
        showToast(t('toast.registrationFailed'), 'error')
      } else {
        showToast(t('toast.loginFailed'), 'error')
      }
    } finally {
      setLoading(false)
    }
  }

  const fillDemo = (u, p) => {
    setMode('login')
    setUsername(u)
    setPassword(p)
  }

  // כרטיסי מתכון דקורטיביים שמרחפים בצד הפתיחה
  const floating = [
    { emoji: '🎂', title: t('hero.card1'), cat: t('cat.Cake'), color: '#ec4899', time: 45 },
    { emoji: '🍞', title: t('hero.card2'), cat: t('cat.Bread'), color: '#d97706', time: 120 },
    { emoji: '🍪', title: t('hero.card3'), cat: t('cat.Cookies'), color: '#a16207', time: 25 },
  ]

  return (
    <div className="login-screen">
      <div className="login-blob b1" />
      <div className="login-blob b2" />
      <div className="login-blob b3" />

      <div className="login-corner">
        <LanguageSelect />
        <button className="btn-icon" onClick={onToggleTheme} title={t('nav.toggleTheme')} aria-label={t('nav.toggleTheme')}>
          {theme === 'dark' ? '☀️' : '🌙'}
        </button>
      </div>

      <div className="login-layout">
        <section className="hero">
          <div className="hero-brand">
            <span className="brand-logo">🍳</span>
            <strong>Recipe Hub</strong>
          </div>
          <h1 className="hero-title">
            {t('hero.title1')}<br />
            <span>{t('hero.title2')}</span>
          </h1>
          <p className="hero-sub">{t('hero.sub')}</p>

          <ul className="hero-features">
            <li><span>📖</span><div><strong>{t('hero.f1')}</strong><small>{t('hero.f1s')}</small></div></li>
            <li><span>🧺</span><div><strong>{t('hero.f2')}</strong><small>{t('hero.f2s')}</small></div></li>
            <li><span>📚</span><div><strong>{t('hero.f3')}</strong><small>{t('hero.f3s')}</small></div></li>
          </ul>

          <div className="hero-cards" aria-hidden="true">
            {floating.map((c, i) => (
              <div key={i} className={`float-card fc${i + 1}`}>
                <div className="fc-media" style={{ background: `linear-gradient(135deg, ${c.color}, color-mix(in srgb, ${c.color} 55%, #1f2430))` }}>
                  <span>{c.emoji}</span>
                </div>
                <div className="fc-body">
                  <strong>{c.title}</strong>
                  <div className="fc-meta">
                    <span className="fc-cat" style={{ background: c.color }}>{c.cat}</span>
                    <span>⏱ {t('card.minutes', { n: c.time })}</span>
                  </div>
                  <div className="fc-stars">★★★★★</div>
                </div>
              </div>
            ))}
          </div>
        </section>

        <div className="login-card">
          <h2>{isRegister ? t('login.registerTitle') : t('login.welcomeTitle')}</h2>
          <p className="login-sub">{isRegister ? t('register.subtitle') : t('login.subtitle')}</p>

          <form onSubmit={submit}>
            <label htmlFor="username">{t('field.username')}</label>
            <input
              id="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoComplete="username"
              autoFocus
            />
            <label htmlFor="password">{t('field.password')}</label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete={isRegister ? 'new-password' : 'current-password'}
              placeholder="••••••••"
            />
            <button className="btn-primary" type="submit" disabled={loading}>
              {loading ? <><span className="spinner" aria-hidden="true" />{t('action.pleaseWait')}</> : isRegister ? t('action.createAccount') : t('action.signIn')}
            </button>
          </form>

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
              <div className="demo-row">
                <button onClick={() => fillDemo('admin', 'admin123')}>👑 admin</button>
                <button onClick={() => fillDemo('user', 'user123')}>👤 user</button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
