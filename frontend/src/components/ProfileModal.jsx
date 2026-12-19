import { useEffect } from 'react'
import Avatar from './Avatar'
import { useLang } from '../i18n.jsx'

export default function ProfileModal({ user, recipes, onClose, onEditRecipe, onDeleteRecipe }) {
  const { t } = useLang()

  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const mine = recipes.filter((r) => r.owner === user.username)
  const favorites = recipes.filter((r) => r.favorite).length
  const ratedByMe = recipes.filter((r) => r.myRating > 0).length

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal profile-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <h2>{t('profile.title')}</h2>
          <button className="modal-close" onClick={onClose} aria-label="Close dialog">✕</button>
        </div>

        <div className="modal-body">
          <div className="profile-hero">
            <Avatar name={user.username} size={72} />
            <div>
              <div className="profile-name">{user.username}</div>
              <span className={`role-badge ${user.isAdmin ? 'admin' : 'user'}`}>
                {user.isAdmin ? t('role.admin') : t('role.user')}
              </span>
            </div>
          </div>

          <div className="profile-stats">
            <div className="pstat"><span>{mine.length}</span>{t('profile.myRecipes')}</div>
            <div className="pstat"><span>{favorites}</span>{t('profile.favorites')}</div>
            <div className="pstat"><span>{ratedByMe}</span>{t('profile.rated')}</div>
          </div>

          <h3 className="profile-section">{t('profile.myRecipes')}</h3>
          {mine.length === 0 ? (
            <p className="profile-empty">{t('profile.empty')}</p>
          ) : (
            <ul className="profile-list">
              {mine.map((r) => (
                <li key={r.id}>
                  <span className="pl-title">{r.title}</span>
                  <span className="pl-cat">{t(`cat.${r.category}`)}</span>
                  <span className="pl-actions">
                    <button className="btn-mini" onClick={() => onEditRecipe(r)}>✏️</button>
                    <button className="btn-mini danger" onClick={() => onDeleteRecipe(r)}>🗑️</button>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  )
}
