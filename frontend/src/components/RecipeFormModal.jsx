import { useState, useEffect, useRef } from 'react'
import { textDir } from '../textDir'
import { useLang } from '../i18n.jsx'
import { imageSrc, shrinkImage } from '../imageTools'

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

  // תמונה: קובץ חדש מהמחשב/טלפון, או הסרה של התמונה הקיימת
  const fileRef = useRef(null)
  const [imageFile, setImageFile] = useState(null) // Blob מוקטן
  const [imagePreview, setImagePreview] = useState(null)
  const [removeImage, setRemoveImage] = useState(false)
  const [imageError, setImageError] = useState(null)
  const [showUrl, setShowUrl] = useState(!!recipe.imageUrl && !recipe.imageVersion)
  useEffect(() => () => { if (imagePreview) URL.revokeObjectURL(imagePreview) }, [imagePreview])

  const pickImage = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setImageError(null)
    try {
      const blob = await shrinkImage(file)
      setImageFile(blob)
      setImagePreview(URL.createObjectURL(blob))
      setRemoveImage(false)
    } catch {
      setImageError(t('form.imageBad'))
    }
  }
  const clearImage = () => {
    setImageFile(null)
    setImagePreview(null)
    setRemoveImage(true)
    setForm((f) => ({ ...f, imageUrl: '' }))
  }
  // מה מוצג כרגע: תמונה חדשה שנבחרה → תמונה קיימת שהועלתה → קישור
  const preview = imagePreview
    || (!removeImage && recipe.imageVersion ? imageSrc(recipe) : null)
    || form.imageUrl
    || null
  // קטגוריה של מתכון קיים שלא ברשימה (למשל ממתכון ישן) — מוסיפים אותה כדי שלא תאבד
  const options = categories.includes(form.category) || form.category === NEW_CATEGORY
    ? categories : [...categories, form.category]

  // לחיצה כפולה על "שמירה" לא תיצור את המתכון פעמיים
  // (ref ולא רק state, כי כמה לחיצות מהירות קורות עוד לפני שהמסך מתעדכן)
  const [saving, setSaving] = useState(false)
  const savingRef = useRef(false)
  const submit = async (e) => {
    e.preventDefault()
    if (savingRef.current || !form.title.trim()) return
    const category = form.category === NEW_CATEGORY ? newCategory.trim() : form.category
    if (!category) return
    savingRef.current = true
    setSaving(true)
    await onSave({
      ...recipe,
      ...form,
      category,
      prepTimeMinutes: form.prepTimeMinutes === '' ? null : Number(form.prepTimeMinutes),
    }, { imageFile, removeImage: removeImage && !!recipe.imageVersion })
    savingRef.current = false
    setSaving(false)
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
          <input dir={textDir(form.title)} value={form.title} onChange={set('title')} maxLength={150} autoFocus placeholder={t('form.titlePlaceholder')} />

          <label>{t('form.description')}</label>
          <input dir={textDir(form.description)} value={form.description} onChange={set('description')} placeholder={t('form.descPlaceholder')} />

          <label>{t('form.source')}</label>
          <input value={form.source} onChange={set('source')} maxLength={100} placeholder={t('form.sourcePlaceholder')} />

          <label>{t('form.image')}</label>
          <input ref={fileRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={pickImage} />
          {preview ? (
            <div className="image-picked">
              <img src={preview} alt="" onError={(e) => { e.currentTarget.style.opacity = 0.2 }} />
              <div className="image-picked-actions">
                <button type="button" className="btn-ghost" onClick={() => fileRef.current?.click()}>🔄 {t('form.imageReplace')}</button>
                <button type="button" className="btn-ghost danger" onClick={clearImage}>🗑 {t('form.imageRemove')}</button>
              </div>
            </div>
          ) : (
            <button type="button" className="image-drop" onClick={() => fileRef.current?.click()}>
              <span className="image-drop-icon">📷</span>
              <strong>{t('form.imageUpload')}</strong>
              <small>{t('form.imageUploadHint')}</small>
            </button>
          )}
          {imageError && <p className="form-error">⚠️ {imageError}</p>}
          {!imagePreview && (showUrl ? (
            <input value={form.imageUrl} onChange={(e) => { set('imageUrl')(e); setRemoveImage(!!recipe.imageVersion) }}
              placeholder={t('form.imagePlaceholder')} />
          ) : (
            <button type="button" className="btn-link url-toggle" onClick={() => setShowUrl(true)}>🔗 {t('form.imageUseLink')}</button>
          ))}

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
          <textarea rows="3" dir={textDir(form.ingredients)} value={form.ingredients} onChange={set('ingredients')}
            placeholder={t('form.ingredientsPlaceholder')} />

          <label>{t('form.instructions')}</label>
          <textarea rows="4" dir={textDir(form.instructions)} value={form.instructions} onChange={set('instructions')}
            placeholder={t('form.instructionsPlaceholder')} />

          {!isAdmin && <p className="form-note">⏳ {t('form.approvalNote')}</p>}

          <div className="modal-foot">
            <button type="button" className="btn-ghost" onClick={onClose}>{t('form.cancel')}</button>
            <button type="submit" className="btn-primary" disabled={saving}>{isEdit ? t('form.save') : t('form.create')}</button>
          </div>
        </form>
      </div>
    </div>
  )
}
