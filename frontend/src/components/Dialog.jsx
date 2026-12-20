import { useCallback, useEffect, useRef, useState } from 'react'
import { useLang } from '../i18n.jsx'

/**
 * חלון שאלה בעיצוב האתר, במקום confirm / prompt של הדפדפן.
 * const [dialog, ask] = useDialog()
 * await ask({ message, ok, danger })  → true, או null בביטול
 * await ask({ message, ok, value })   → הטקסט שהוקלד, או null בביטול
 */
export function useDialog() {
  const [request, setRequest] = useState(null)
  const ask = useCallback((options) => new Promise((resolve) => setRequest({ ...options, resolve })), [])
  const answer = (result) => {
    setRequest(null)
    request.resolve(result)
  }
  return [request && <Dialog {...request} onAnswer={answer} />, ask]
}

function Dialog({ message, ok, danger, value, onAnswer }) {
  const { t } = useLang()
  const ref = useRef(null)
  const [text, setText] = useState(value)
  const hasInput = value !== undefined

  useEffect(() => { if (!ref.current.open) ref.current.showModal() }, [])

  return (
    <dialog
      ref={ref}
      className="ask"
      aria-label={message}
      onCancel={(e) => { e.preventDefault(); onAnswer(null) }}
      onKeyDown={(e) => e.stopPropagation()} // Escape סוגר רק את השאלה, לא את המתכון שמאחוריה
      onClick={(e) => { if (e.target === ref.current) onAnswer(null) }}
    >
      <form onSubmit={(e) => { e.preventDefault(); onAnswer(hasInput ? text : true) }}>
        {danger && <div className="ask-icon" aria-hidden="true">🗑️</div>}
        <p>{message}</p>
        {hasInput && <input autoFocus value={text} onChange={(e) => setText(e.target.value)} aria-label={message} />}
        <div className="ask-actions">
          <button type="button" className="btn-ghost" autoFocus={danger} onClick={() => onAnswer(null)}>{t('form.cancel')}</button>
          <button className={danger ? 'btn-danger' : 'btn-primary'}>{ok}</button>
        </div>
      </form>
    </dialog>
  )
}
