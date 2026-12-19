import { useEffect, useState } from 'react'
import StarRating from './StarRating'
import { useLang } from '../i18n.jsx'

const CATEGORY_COLORS = {
  Breakfast: '#f59e0b', Dinner: '#ef4444', Lunch: '#10b981',
  Salad: '#22c55e', Dessert: '#ec4899',
}

function foodFallback(recipe) {
  const tag = encodeURIComponent((recipe.category || 'food').toLowerCase())
  return `https://loremflickr.com/640/360/food,${tag}?lock=${recipe.id || 1}`
}

export default function RecipeDetailModal({ recipe, canModify, onClose, onEdit, onDelete, onToggleFavorite, onRate, onPrint }) {
  const { t } = useLang()
  const color = CATEGORY_COLORS[recipe.category] || '#6366f1'
  const fallback = foodFallback(recipe)
  const [src, setSrc] = useState(recipe.imageUrl || fallback)
  const [failed, setFailed] = useState(false)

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
          {failed ? <span className="detail-hero-emoji">🍽️</span>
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
          <h2 className="detail-title">{recipe.title}</h2>
          <div className="detail-sub">
            <StarRating
              average={recipe.averageRating || 0}
              count={recipe.ratingCount || 0}
              myRating={recipe.myRating || 0}
              onRate={(stars) => onRate(recipe, stars)}
            />
            <span className="owner">{t('card.by', { owner: recipe.owner || '—' })}</span>
          </div>

          {recipe.source && <p className="card-source">📖 {t('card.source', { source: recipe.source })}</p>}
          {recipe.description && <p className="detail-desc">{recipe.description}</p>}

          {recipe.ingredients && (
            <section className="detail-section">
              <h3>{t('card.ingredients')}</h3>
              <p>{recipe.ingredients}</p>
            </section>
          )}
          {recipe.instructions && (
            <section className="detail-section">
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
