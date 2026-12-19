import { useState, useEffect } from 'react'
import { useLang } from '../i18n.jsx'
import { recipeProblem } from '../recipeRules'

const NEW_CATEGORY = '__new__'

export default function RecipeFormModal({ recipe, categories, isAdmin, onSave, onClose }) {
  const { t } = useLang()
  const isEdit = !!recipe.id

  // סגירה ב-Escape
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const [form, setForm] = useState({
    title: recipe.title || '',
    description: recipe.description || '',
    source: recipe.source || '',
    ingredients: recipe.ingredients || '',
    instructions: recipe.instructions || '',
    category: recipe.category || 'Other',
    prepTimeMinutes: recipe.prepTimeMinutes ?? '',
    imageUrl: recipe.imageUrl || '',
  })

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value })
  const [newCategory, setNewCategory] = useState('')
  const [error, setError] = useState(null)
  // קטגוריה של מתכון קיים שלא ברשימה (למשל ממתכון ישן) — מוסיפים אותה כדי שלא תאבד
  const options = categories.includes(form.category) || form.category === NEW_CATEGORY
    ? categories : [...categories, form.category]

  const submit = (e) => {
    e.preventDefault()
    if (!form.title.trim()) return
    const category = form.category === NEW_CATEGORY ? newCategory.trim() : form.category
    if (!category) return
    const problem = recipeProblem({ ...form, category })
    if (problem) {
      setError(problem)
      return
    }
    setError(null)
    onSave({
      ...recipe,
      ...form,
      category,
      prepTimeMinutes: form.prepTimeMinutes === '' ? null : Number(form.prepTimeMinutes),
    })
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <h2>{isEdit ? t('form.editTitle') : t('form.newTitle')}</h2>
          <button className="modal-close" onClick={onClose} aria-label="Close dialog">✕</button>
        </div>

        <form onSubmit={submit} className="modal-body">
          <label>{t('form.title')}</label>
          <input value={form.title} onChange={set('title')} autoFocus placeholder={t('form.titlePlaceholder')} />

          <label>{t('form.description')}</label>
          <input value={form.description} onChange={set('description')} placeholder={t('form.descPlaceholder')} />

          <label>{t('form.source')}</label>
          <input value={form.source} onChange={set('source')} maxLength={100} placeholder={t('form.sourcePlaceholder')} />

          <label>{t('form.imageUrl')}</label>
          <input value={form.imageUrl} onChange={set('imageUrl')} placeholder={t('form.imagePlaceholder')} />
          {form.imageUrl && (
            <img className="img-preview" src={form.imageUrl} alt="preview"
              onError={(e) => { e.currentTarget.style.display = 'none' }}
              onLoad={(e) => { e.currentTarget.style.display = 'block' }} />
          )}

          <div className="form-row">
            <div>
              <label>{t('form.category')}</label>
              <select value={form.category} onChange={set('category')}>
                {options.map((c) => (
                  <option key={c} value={c}>{t(`cat.${c}`)}</option>
                ))}
                <option value={NEW_CATEGORY}>{t('form.addCategory')}</option>
              </select>
              {form.category === NEW_CATEGORY && (
                <input
                  className="new-category"
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  placeholder={t('form.newCategoryPlaceholder')}
                  maxLength={40}
                  autoFocus
                  required
                />
              )}
            </div>
            <div>
              <label>{t('form.prepTime')}</label>
              <input
                type="number"
                min="0"
                value={form.prepTimeMinutes}
                onChange={set('prepTimeMinutes')}
                placeholder="30"
              />
            </div>
          </div>

          <label>{t('form.ingredients')}</label>
          <textarea rows="3" value={form.ingredients} onChange={set('ingredients')}
            placeholder={t('form.ingredientsPlaceholder')} />

          <label>{t('form.instructions')}</label>
          <textarea rows="4" value={form.instructions} onChange={set('instructions')}
            placeholder={t('form.instructionsPlaceholder')} />

          {!isAdmin && <p className="form-note">⏳ {t('form.approvalNote')}</p>}
          {error && <p className="form-error" role="alert">⚠️ {t(error)}</p>}

          <div className="modal-foot">
            <button type="button" className="btn-ghost" onClick={onClose}>{t('form.cancel')}</button>
            <button type="submit" className="btn-primary">{isEdit ? t('form.save') : t('form.create')}</button>
          </div>
        </form>
      </div>
    </div>
  )
}
