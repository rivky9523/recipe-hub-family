import { useEffect, useState } from 'react'
import StarRating from './StarRating'
import { useLang } from '../i18n.jsx'
import { imageSrc } from '../imageTools'
import { categoryColor, categoryEmoji } from '../categories'
import { textDir } from '../textDir'
import { isPending, isRejected } from '../recipeRules'


function foodFallback(recipe) {
  const tag = encodeURIComponent((recipe.category || 'food').toLowerCase())
  return `https://loremflickr.com/640/360/food,${tag}?lock=${recipe.id || 1}`
}

export default function RecipeDetailModal({ recipe, canModify, isAdmin, onApprove, onReject, onClose, onEdit, onDelete, onToggleFavorite, onRate, onPrint }) {
  const { t } = useLang()
  const color = categoryColor(recipe.category)
  // כיוון אחד לכל המתכון, כדי שהחלקים שלו יהיו מיושרים לאותו צד
  const dir = textDir(recipe.title, recipe.description, recipe.ingredients, recipe.instructions)
  const fallback = foodFallback(recipe)
  const [src, setSrc] = useState(imageSrc(recipe) || fallback)
  const [failed, setFailed] = useState(false)
  // מתכון שקיבל תמונה חדשה — מציגים אותה מיד
  const currentSrc = imageSrc(recipe) || fallback
  useEffect(() => { setSrc(currentSrc); setFailed(false) }, [currentSrc])

  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const onImgError = () => {
    if (src !== fallback) setSrc(fallback)
    else setFailed(true)
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal detail-modal" onClick={(e) => e.stopPropagation()}>
        <div className="detail-hero" style={failed ? { background: `linear-gradient(135deg, ${color}, #6366f1)` } : undefined}>
          {failed ? <span className="detail-hero-emoji">{categoryEmoji(recipe.category)}</span>
            : <img src={src} alt={recipe.title} onError={onImgError} />}
          <button className="detail-close" onClick={onClose} aria-label="Close dialog">✕</button>
          <button
            className={`fav-btn ${recipe.favorite ? 'on' : ''}`}
            aria-label={t('filter.favorites')}
            aria-pressed={recipe.favorite}
            onClick={() => onToggleFavorite(recipe)}
          >
            {recipe.favorite ? '❤️' : '🤍'}
          </button>
          <div className="detail-hero-meta">
            {recipe.category && <span className="cat-badge" style={{ background: color }}>{t(`cat.${recipe.category}`)}</span>}
            {recipe.prepTimeMinutes != null && <span className="prep-chip">⏱ {t('card.minutes', { n: recipe.prepTimeMinutes })}</span>}
          </div>
        </div>

        <div className="detail-body">
          <h2 className="detail-title" dir={dir}>{recipe.title}</h2>
          <div className="detail-sub">
            <StarRating
              average={recipe.averageRating || 0}
              count={recipe.ratingCount || 0}
              myRating={recipe.myRating || 0}
              onRate={(stars) => onRate(recipe, stars)}
            />
            <span className="owner">{t('card.by', { owner: recipe.owner || '—' })}</span>
          </div>

          {(isPending(recipe) || isRejected(recipe)) && (
            <div className={`status-box ${isPending(recipe) ? 'pending' : 'rejected'}`}>
              <span>
                {isPending(recipe) ? `⏳ ${t('status.pendingLong')}` : `❌ ${t('status.rejectedLong')}`}
              </span>
              {isAdmin && (
                <span className="status-actions">
                  <button className="btn-approve" onClick={() => onApprove(recipe)}>✅ {t('status.approve')}</button>
                  {isPending(recipe) && (
                    <button className="btn-ghost danger" onClick={() => onReject(recipe)}>❌ {t('status.reject')}</button>
                  )}
                </span>
              )}
            </div>
          )}
          {recipe.source && <p className="card-source">📖 {t('card.source', { source: recipe.source })}</p>}
          {recipe.description && <p className="detail-desc" dir={dir}>{recipe.description}</p>}

          {recipe.ingredients && (
            <section className="detail-section" dir={dir}>
              <h3>{t('card.ingredients')}</h3>
              <p>{recipe.ingredients}</p>
            </section>
          )}
          {recipe.instructions && (
            <section className="detail-section" dir={dir}>
              <h3>{t('card.instructions')}</h3>
              <p>{recipe.instructions}</p>
            </section>
          )}

          <div className="detail-actions">
            <button className="btn-ghost" onClick={() => onPrint(recipe)}>🖨️ {t('card.print')}</button>
            {canModify && <button className="btn-ghost" onClick={() => onEdit(recipe)}>{t('card.edit')}</button>}
            {canModify && <button className="btn-ghost danger" onClick={() => onDelete(recipe)}>{t('card.delete')}</button>}
          </div>
        </div>
      </div>
    </div>
  )
}
