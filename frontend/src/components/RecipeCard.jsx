import { useState, useEffect } from 'react'
import StarRating from './StarRating'
import { useLang } from '../i18n.jsx'
import { imageSrc } from '../imageTools'
import { categoryColor, categoryEmoji } from '../categories'
import { textDir } from '../textDir'
import { isPending, isRejected } from '../recipeRules'


// תמונת אוכל אוטומטית לפי הקטגוריה (כשאין תמונה משלך / כשהיא נשברת)
function foodFallback(recipe) {
  const tag = encodeURIComponent((recipe.category || 'food').toLowerCase())
  return `https://loremflickr.com/400/250/food,${tag}?lock=${recipe.id || 1}`
}

export default function RecipeCard({ recipe, onView, onToggleFavorite, onRate, matchCount = 0, kitchenTotal = 0, onApprove, onReject }) {
  const { t } = useLang()
  const color = categoryColor(recipe.category)
  const fallback = foodFallback(recipe)
  const [src, setSrc] = useState(imageSrc(recipe) || fallback)
  const [failed, setFailed] = useState(false)
  // מתכון שקיבל תמונה חדשה — מציגים אותה מיד
  const currentSrc = imageSrc(recipe) || fallback
  useEffect(() => { setSrc(currentSrc); setFailed(false) }, [currentSrc])

  const onImgError = () => {
    if (src !== fallback) setSrc(fallback)
    else setFailed(true)
  }

  return (
    <article className="card">
      <div
        className="card-media"
        style={failed ? { background: `linear-gradient(135deg, ${color}, color-mix(in srgb, ${color} 55%, #1f2430))` } : undefined}
        onClick={() => onView(recipe)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => { if (e.key === 'Enter') onView(recipe) }}
      >
        {failed ? (
          <span className="card-media-emoji">{categoryEmoji(recipe.category)}</span>
        ) : (
          <img src={src} alt={recipe.title} loading="lazy" onError={onImgError} />
        )}
        <div className="card-media-shade" />
        <button
          className={`fav-btn ${recipe.favorite ? 'on' : ''}`}
          aria-label={t('filter.favorites')}
          aria-pressed={recipe.favorite}
          onClick={(e) => { e.stopPropagation(); onToggleFavorite(recipe) }}
        >
          {recipe.favorite ? '❤️' : '🤍'}
        </button>
        {isPending(recipe) && <span className="status-badge pending">⏳ {t('status.pending')}</span>}
        {isRejected(recipe) && <span className="status-badge rejected">❌ {t('status.rejected')}</span>}
        <div className="card-media-meta">
          {recipe.category && (
            <span className="cat-badge" style={{ background: color }}>{t(`cat.${recipe.category}`)}</span>
          )}
          {recipe.prepTimeMinutes != null && (
            <span className="prep-chip">⏱ {t('card.minutes', { n: recipe.prepTimeMinutes })}</span>
          )}
        </div>
      </div>

      <div className="card-body">
        <h3 className="card-title" dir={textDir(recipe.title, recipe.description)} onClick={() => onView(recipe)}>{recipe.title}</h3>
        <StarRating
          average={recipe.averageRating || 0}
          count={recipe.ratingCount || 0}
          myRating={recipe.myRating || 0}
          onRate={(stars) => onRate(recipe, stars)}
        />
        {recipe.source && <p className="card-source">📖 {t('card.source', { source: recipe.source })}</p>}
        {matchCount > 0 && (
          <p className="kitchen-match">🧺 {t('card.kitchenMatch', { n: matchCount, total: kitchenTotal })}</p>
        )}
        {recipe.description && <p className="card-desc" dir={textDir(recipe.title, recipe.description)}>{recipe.description}</p>}
        <div className="card-foot">
          <span className="owner">{t('card.by', { owner: recipe.owner || '—' })}</span>
          <button className="card-view" onClick={() => onView(recipe)}>{t('card.view')}</button>
        </div>
        {onApprove && (
          <div className="card-approve">
            <button className="btn-approve" onClick={() => onApprove(recipe)}>✓ {t('status.approve')}</button>
            <button className="btn-reject" onClick={() => onReject(recipe)}>✕ {t('status.reject')}</button>
          </div>
        )}
      </div>
    </article>
  )
}
