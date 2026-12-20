import { useMemo, useState } from 'react'
import { useLang } from '../i18n.jsx'
import { parseRecipeText } from '../wordImport'
import { textDir } from '../textDir'

let nextId = 1
const toItem = (lines) => ({ id: nextId++, lines, include: true, open: false })
const count = (text) => (text ? text.split('\n').length : 0)

// replaces = שם של מתכון שמור שמפצלים (יימחק אחרי השמירה).
// בדיקה לפני שמירה של קובץ עם כמה מתכונים: תיקון שם וקטגוריה, חיבור מתכון לקודם, או פיצול בשורה מסוימת
export default function ImportPreviewModal({ texts, categories, saving, replaces, onSave, onKeep, onClose }) {
  const { t } = useLang()
  const [items, setItems] = useState(() => texts.map((text) => toItem(text.split('\n'))))

  // מה שזוהה מהטקסט + מה שתוקן ידנית
  const recipes = useMemo(
    () => items.map((it) => {
      const parsed = parseRecipeText(it.lines.join('\n'))
      return { ...parsed, title: it.title ?? parsed.title, category: it.category ?? parsed.category }
    }),
    [items]
  )
  const chosen = items.filter((it, i) => it.include && recipes[i].title.trim())

  const patch = (id, change) => setItems((list) => list.map((it) => (it.id === id ? { ...it, ...change } : it)))
  const merge = (i) => setItems((list) => {
    const joined = { ...list[i - 1], lines: [...list[i - 1].lines, ...list[i].lines] }
    return [...list.slice(0, i - 1), joined, ...list.slice(i + 1)]
  })
  const splitAt = (i, line) => setItems((list) => {
    const it = list[i]
    return [...list.slice(0, i), { ...it, lines: it.lines.slice(0, line) }, toItem(it.lines.slice(line)), ...list.slice(i + 1)]
  })

  const save = async () => {
    const batch = chosen.map((it) => ({ id: it.id, data: recipes[items.indexOf(it)] }))
    const savedIds = await onSave(batch)
    // מה שלא נשמר נשאר במסך, כדי שאפשר יהיה לנסות שוב בלי ליצור כפילויות
    setItems((list) => list.filter((it) => !savedIds.includes(it.id)))
  }

  return (
    <div className="modal-overlay">
      <div className="modal import-modal" role="dialog" aria-modal="true" aria-label={t('import.title', { n: items.length })}>
        <div className="modal-head">
          <div>
            <h2>{replaces ? t('split.title', { n: items.length }) : t('import.title', { n: items.length })}</h2>
            <p className="import-hint">{replaces ? t('split.hint', { title: replaces }) : t('import.hint')}</p>
          </div>
          <button className="modal-close" onClick={onClose} disabled={saving} aria-label={t('form.cancel')}>✕</button>
        </div>

        <ol className="import-list">
          {items.map((it, i) => {
            const r = recipes[i]
            const options = categories.includes(r.category) ? categories : [...categories, r.category]
            return (
              <li key={it.id} className={it.include ? '' : 'off'}>
                <div className="import-row">
                  <input
                    type="checkbox"
                    checked={it.include}
                    onChange={(e) => patch(it.id, { include: e.target.checked })}
                    aria-label={t('import.include', { title: r.title })}
                  />
                  <input
                    className="import-name"
                    value={r.title}
                    maxLength={150}
                    dir={textDir(r.title)}
                    onChange={(e) => patch(it.id, { title: e.target.value })}
                    aria-label={t('form.title')}
                  />
                  <select value={r.category} onChange={(e) => patch(it.id, { category: e.target.value })} aria-label={t('form.category')}>
                    {options.map((c) => <option key={c} value={c}>{t(`cat.${c}`)}</option>)}
                  </select>
                </div>
                <div className="import-meta">
                  <span>{t('import.counts', { ing: count(r.ingredients), steps: count(r.instructions) })}</span>
                  {r.source && <span>📖 {r.source}</span>}
                  <button type="button" onClick={() => patch(it.id, { open: !it.open })} aria-expanded={it.open}>
                    {it.open ? t('import.hide') : t('import.show')}
                  </button>
                  {i > 0 && <button type="button" onClick={() => merge(i)}>{t('import.merge')}</button>}
                </div>
                {it.open && (
                  <div className="import-lines" dir={textDir(it.lines.join(' '))}>
                    {it.lines.map((line, n) => (
                      <div key={n} className={n === 0 ? 'first' : ''}>
                        <span>{line}</span>
                        {n > 0 && <button type="button" onClick={() => splitAt(i, n)}>✂ {t('import.split')}</button>}
                      </div>
                    ))}
                  </div>
                )}
              </li>
            )
          })}
        </ol>

        <div className="import-foot">
          {onKeep && <button className="btn-ghost import-keep" onClick={onKeep} disabled={saving}>{t('split.keep')}</button>}
          <button className="btn-ghost" onClick={onClose} disabled={saving}>{t('form.cancel')}</button>
          <button className="btn-primary" onClick={save} disabled={saving || !chosen.length}>
            {saving ? t('action.pleaseWait') : t('import.save', { n: chosen.length })}
          </button>
        </div>
      </div>
    </div>
  )
}
