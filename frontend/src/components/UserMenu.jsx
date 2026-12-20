import { useEffect, useRef, useState } from 'react'
import Avatar from './Avatar'
import { useLang } from '../i18n.jsx'

// תפריט המשתמש בפינה: פרופיל, ייבוא/ייצוא, ערכת נושא והתנתקות — במקום שורת כפתורים עמוסה
export default function UserMenu({ user, theme, importing, onToggleTheme, onProfile, onImport, onExport, onLogout, photosMissing = 0, fillingPhotos, onFillPhotos, onUsers }) {
  const { t } = useLang()
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  // סגירה בלחיצה מחוץ לתפריט או ב-Escape
  useEffect(() => {
    if (!open) return
    const onClick = (e) => { if (!ref.current?.contains(e.target)) setOpen(false) }
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false) }
    document.addEventListener('mousedown', onClick)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onClick)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  const run = (fn) => () => { setOpen(false); fn() }

  return (
    <div className="user-menu" ref={ref}>
      <button
        className="user-menu-btn"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
      >
        <Avatar name={user.username} size={34} />
        <span className="user-menu-name" dir="auto" title={user.username}>{user.username}</span>
        <span className="chev" aria-hidden="true">▾</span>
      </button>

      {open && (
        <div className="menu" role="menu">
          <div className="menu-head">
            <Avatar name={user.username} size={40} />
            <div>
              {/* במייל ארוך — מעבר שורה לפני ה-@ ולא באמצע השם */}
              <strong dir="auto">{user.username.split('@').map((part, i) => (i ? <span key={i}><wbr />@{part}</span> : part))}</strong>
              <span className={`role-badge ${user.isAdmin ? 'admin' : 'user'}`}>
                {user.isAdmin ? t('role.admin') : t('role.user')}
              </span>
            </div>
          </div>
          <button role="menuitem" onClick={run(onProfile)}>👤 {t('menu.profile')}</button>
          {user.isAdmin && <button role="menuitem" onClick={run(onUsers)}>👥 {t('menu.users')}</button>}
          <button role="menuitem" onClick={run(onImport)} disabled={importing}>📄 {t('menu.import')}</button>
          <button role="menuitem" onClick={run(onExport)}>📚 {t('booklet.button')}</button>
          {photosMissing > 0 && (
            <button role="menuitem" onClick={run(onFillPhotos)} disabled={fillingPhotos}>
              🖼️ {fillingPhotos ? t('action.pleaseWait') : t('photos.menu', { n: photosMissing })}
            </button>
          )}
          <div className="menu-sep" />
          <button role="menuitem" onClick={onToggleTheme}>
            {theme === 'dark' ? `☀️ ${t('menu.lightMode')}` : `🌙 ${t('menu.darkMode')}`}
          </button>
          <div className="menu-sep" />
          <button role="menuitem" className="danger" onClick={run(onLogout)}>↪ {t('nav.logout')}</button>
        </div>
      )}
    </div>
  )
}
