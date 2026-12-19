import { useState } from 'react'
import { useLang } from '../i18n.jsx'

// ווידג'ט דירוג: מציג ממוצע + מאפשר למשתמש לדרג בלחיצה.
export default function StarRating({ average, count, myRating, onRate }) {
  const { t } = useLang()
  const [hover, setHover] = useState(0)

  return (
    <div className="rating">
      <div className="stars" onMouseLeave={() => setHover(0)}>
        {[1, 2, 3, 4, 5].map((n) => {
          const active = hover ? n <= hover : n <= myRating
          return (
            <button
              key={n}
              className={`star ${active ? 'active' : ''}`}
              onMouseEnter={() => setHover(n)}
              onClick={() => onRate(n)}
              aria-label={`${n}`}
            >
              {active ? '★' : '☆'}
            </button>
          )
        })}
      </div>
      <span className="rating-meta">
        {count > 0 ? `${average.toFixed(1)} (${count})` : t('card.noRatings')}
        {myRating > 0 && <span className="my-rating"> · {t('card.you', { n: myRating })}</span>}
      </span>
    </div>
  )
}
