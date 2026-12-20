import { useEffect, useState } from 'react'
import Avatar from './Avatar'
import { usersApi } from '../api'
import { useLang } from '../i18n.jsx'

/** מנהל: רשימת המשתמשים הרשומים, עם חסימה ומחיקה. */
export default function UsersModal({ me, ask, showToast, onChanged, onClose }) {
  const { t, lang } = useLang()
  const [users, setUsers] = useState(null) // null = בטעינה
  const [failed, setFailed] = useState(false)
  const [search, setSearch] = useState('')
  const [busy, setBusy] = useState(null) // מזהה המשתמש שפעולה עליו עוד רצה

  const load = async () => {
    setFailed(false)
    try {
      setUsers(await usersApi.list())
    } catch {
      setFailed(true)
    }
  }
  useEffect(() => { load() }, [])

  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const act = async (u, kind) => {
    const name = u.username
    if (kind !== 'unblock') {
      const message = t(kind === 'block' ? 'users.confirmBlock' : 'users.confirmDelete', { name })
      if (!await ask({ message, ok: t(kind === 'block' ? 'users.block' : 'users.delete'), danger: kind === 'delete' })) return
    }
    setBusy(u.id)
    try {
      if (kind === 'block') await usersApi.block(u.id)
      else if (kind === 'unblock') await usersApi.unblock(u.id)
      else await usersApi.remove(u.id)
      showToast(t(`users.${kind === 'delete' ? 'deleted' : kind === 'block' ? 'blocked' : 'unblocked'}Done`, { name }), 'success')
      await load()
      if (kind === 'delete') onChanged() // מתכונים ותגובות השתנו
    } catch {
      showToast(t('toast.saveFailed'), 'error')
    } finally {
      setBusy(null)
    }
  }

  const q = search.trim().toLowerCase()
  const shown = (users || []).filter((u) => !q || u.username.toLowerCase().includes(q))

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal users-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <h2>👥 {t('users.title')}</h2>
          <button className="modal-close" onClick={onClose} aria-label="Close dialog">✕</button>
        </div>

        <div className="modal-body">
          {failed ? (
            <p className="profile-empty">{t('users.loadFailed')}</p>
          ) : users === null ? (
            <p className="profile-empty"><span className="spinner" aria-hidden="true" /> {t('action.pleaseWait')}</p>
          ) : (
            <>
              <div className="users-top">
                <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder={t('users.search')} aria-label={t('users.search')} />
                <span className="users-count">{t('users.count', { n: users.length })}</span>
              </div>
              {shown.length === 0 ? (
                <p className="profile-empty">{t('users.empty')}</p>
              ) : (
                <ul className="users-list">
                  {shown.map((u) => (
                    <li key={u.id} className={u.blocked ? 'is-blocked' : ''}>
                      <Avatar name={u.username} size={38} />
                      <div className="ul-info">
                        {/* bdi: שם באנגלית נשאר תקין, אבל מיושר כמו שאר השורה */}
                        <strong><bdi>{u.username}</bdi></strong>
                        <div className="ul-meta">
                          {u.admin && <span className="role-badge admin">{t('role.admin')}</span>}
                          {u.blocked && <span className="ul-blocked">{t('users.blocked')}</span>}
                          <span>{t('users.stats', { r: u.recipes, c: u.comments })}</span>
                          {u.createdAt && (
                            <span>{t('users.joined', { date: new Date(u.createdAt).toLocaleDateString(lang) })}</span>
                          )}
                        </div>
                      </div>
                      <div className="ul-actions">
                        {u.username === me ? (
                          <span className="ul-you">{t('users.you')}</span>
                        ) : !u.admin && (
                          <>
                            <button className="btn-mini" disabled={busy === u.id}
                              onClick={() => act(u, u.blocked ? 'unblock' : 'block')}>
                              {u.blocked ? `✅ ${t('users.unblock')}` : `⛔ ${t('users.block')}`}
                            </button>
                            <button className="btn-mini danger" disabled={busy === u.id} onClick={() => act(u, 'delete')}>
                              🗑️ {t('users.delete')}
                            </button>
                          </>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}
