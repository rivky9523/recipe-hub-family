import { useState, useEffect, useMemo, useRef } from 'react'
import { commentsApi, recipesApi } from '../api'
import RecipeCard from '../components/RecipeCard'
import RecipeFormModal from '../components/RecipeFormModal'
import RecipeDetailModal from '../components/RecipeDetailModal'
import RecipeComments, { CommentList } from '../components/Comments'
import ProfileModal from '../components/ProfileModal'
import UsersModal from '../components/UsersModal'
import { printRecipe } from '../print'
import { useLang } from '../i18n.jsx'
import { parseRecipeText, readWordFile, splitSavedRecipe } from '../wordImport'
import ImportPreviewModal from '../components/ImportPreviewModal'
import { allCategories } from '../categories'
import { isPending, isRejected, isPublished } from '../recipeRules'
import { categoryColor, categoryEmoji } from '../categories'
import LanguageSelect from '../components/LanguageSelect'
import UserMenu from '../components/UserMenu'
import { useDialog } from '../components/Dialog'
import { printBooklet } from '../booklet'
import { needsPhoto, photoUrl } from '../stockPhotos'

const PAGE_SIZE = 9
const PAGE_BUTTONS = 4 // כמה מספרי עמודים מוצגים בבת אחת

// "מה יש לי במטבח": מפרקים את הרשימה למצרכים, ומורידים סיומת רבים
// כדי ש"ביצים" ימצא גם "ביצה" ו"עגבניות" ימצא גם "עגבניה".
function parseKitchen(text) {
  return text
    .split(/[,，\n]+/)
    .map((w) => w.trim().toLowerCase())
    .filter(Boolean)
    .map((w) => (w.length > 3 ? w.replace(/(ים|ות|s)$/, '') : w))
}

function countKitchenMatches(recipe, items) {
  const text = `${recipe.ingredients || ''} ${recipe.title || ''}`.toLowerCase()
  return items.filter((w) => text.includes(w)).length
}

export default function Recipes({ user, onLogout, showToast, theme, onToggleTheme }) {
  const { t, lang } = useLang()
  const [dialog, ask] = useDialog()
  const [recipes, setRecipes] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')
  // לשונית: all = כל המתכונים המפורסמים, mine = שלי (כולל ממתינים), favorites, comments = פיד התגובות, pending = לאישור (ADMIN)
  const [view, setView] = useState('all')
  const [source, setSource] = useState('All') // של מי המתכון
  const [kitchen, setKitchen] = useState('') // מה יש לי במטבח
  const [page, setPage] = useState(1)
  const [profileOpen, setProfileOpen] = useState(false)
  const [usersOpen, setUsersOpen] = useState(false)
  const [editing, setEditing] = useState(null) // recipe object, or {} for new, or null = closed
  const [viewingId, setViewingId] = useState(null) // id של המתכון בתצוגת פירוט
  const [importing, setImporting] = useState(false)
  const fileInput = useRef(null)

  // null = התגובות לא נטענו (שאר האתר ממשיך לעבוד)
  const [comments, setComments] = useState([])
  const loadComments = async () => {
    try {
      setComments(await commentsApi.list())
    } catch {
      setComments(null)
    }
  }

  const load = async () => {
    setLoading(true)
    loadComments()
    try {
      setRecipes(await recipesApi.list())
    } catch {
      showToast(t('toast.loadFailed'), 'error')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // שם הקטגוריה בשפה הנוכחית (הערך עצמו נשאר באנגלית לצורך הסינון/השרת)
  const catLabel = (c) => (c === 'All' ? t('filter.all') : t(`cat.${c}`))

  const formCategories = useMemo(() => allCategories(recipes), [recipes])
  const categories = useMemo(() => ['All', ...formCategories], [formCategories])

  const sources = useMemo(() => {
    const set = new Set(recipes.map((r) => r.source?.trim()).filter(Boolean))
    return Array.from(set).sort((a, b) => a.localeCompare(b, lang))
  }, [recipes, lang])

  const kitchenItems = useMemo(() => parseKitchen(kitchen), [kitchen])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    const list = recipes.filter((r) => {
      const matchesCat = category === 'All' || r.category === category
      // מתכונים שממתינים לאישור לא מופיעים עם שאר המתכונים — רק בלשונית "לאישור" ובלשונית "שלי"
      const matchesView =
        view === 'pending' ? isPending(r)
        : view === 'mine' ? r.owner === user.username
        : view === 'favorites' ? isPublished(r) && r.favorite
        : isPublished(r)
      const matchesText =
        !q ||
        r.title?.toLowerCase().includes(q) ||
        r.description?.toLowerCase().includes(q) ||
        r.ingredients?.toLowerCase().includes(q)
      const matchesSource = source === 'All' || r.source?.trim() === source
      const matchesKitchen = kitchenItems.length === 0 || countKitchenMatches(r, kitchenItems) > 0
      return matchesCat && matchesView && matchesText && matchesSource && matchesKitchen
    })
    // במצב "מה יש לי במטבח" — המתכונים שמשתמשים בהכי הרבה מהמצרכים שלי קודם
    if (kitchenItems.length) {
      list.sort((a, b) => countKitchenMatches(b, kitchenItems) - countKitchenMatches(a, kitchenItems))
    }
    return list
  }, [recipes, search, category, view, user.username, source, kitchenItems])

  // עימוד
  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const pageItems = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
  // חלון של מספרי עמודים שזז עם הדפדוף, כך שהעמוד הנוכחי תמיד בתוכו
  const firstButton = Math.max(1, Math.min(page - 1, pageCount - PAGE_BUTTONS + 1))
  const pageButtons = Array.from({ length: Math.min(PAGE_BUTTONS, pageCount) }, (_, i) => firstButton + i)
  useEffect(() => { setPage(1) }, [search, category, view, source, kitchen])
  useEffect(() => { if (page > pageCount) setPage(pageCount) }, [page, pageCount])

  // בפיד: תגובות שאושרו, וגם תגובות שלי שעוד ממתינות. השאר מחכות למנהלת בלשונית "לאישור".
  const feed = useMemo(
    () => (comments || []).filter((c) => c.approved || c.username === user.username),
    [comments, user.username]
  )
  const pendingComments = useMemo(
    () => (user.isAdmin ? (comments || []).filter((c) => !c.approved) : []),
    [comments, user.isAdmin]
  )

  const counts = useMemo(() => ({
    all: recipes.filter(isPublished).length,
    mine: recipes.filter((r) => r.owner === user.username).length,
    favorites: recipes.filter((r) => isPublished(r) && r.favorite).length,
    comments: feed.length,
    pending: recipes.filter(isPending).length + pendingComments.length,
  }), [recipes, user.username, feed, pendingComments])

  const tabs = [
    { id: 'all', icon: '🍽️', label: t('view.all') },
    { id: 'mine', icon: '👤', label: t('view.mine') },
    { id: 'favorites', icon: '❤️', label: t('view.favorites') },
    { id: 'comments', icon: '💬', label: t('view.comments') },
    ...(user.isAdmin ? [{ id: 'pending', icon: '⏳', label: t('view.pending'), alert: counts.pending > 0 }] : []),
  ]
  const hasFilters = search || category !== 'All' || source !== 'All' || kitchen
  const clearFilters = () => { setSearch(''); setCategory('All'); setSource('All'); setKitchen('') }

  const handleRate = async (recipe, stars) => {
    try {
      await recipesApi.rate(recipe.id, stars)
      setRecipes(await recipesApi.list()) // רענון כדי לעדכן ממוצע + מונה
    } catch {
      showToast(t('toast.ratingFailed'), 'error')
    }
  }

  const toggleFavorite = async (recipe) => {
    setRecipes((list) =>
      list.map((r) => (r.id === recipe.id ? { ...r, favorite: !r.favorite } : r))
    )
    try {
      if (recipe.favorite) await recipesApi.unfavorite(recipe.id)
      else await recipesApi.favorite(recipe.id)
    } catch {
      showToast(t('toast.favoriteFailed'), 'error')
      setRecipes((list) =>
        list.map((r) => (r.id === recipe.id ? { ...r, favorite: recipe.favorite } : r))
      )
    }
  }

  const handleSave = async (data, { imageFile, removeImage } = {}) => {
    let saved
    try {
      saved = data.id ? await recipesApi.update(data.id, data) : await recipesApi.create(data)
    } catch {
      showToast(t('toast.saveFailed'), 'error')
      return
    }
    // אחרי שהמתכון נשמר (ויש לו מזהה) — מעלים / מסירים את התמונה
    let imageFailed = false
    try {
      if (imageFile) await recipesApi.uploadImage(saved.id, imageFile)
      else if (removeImage) await recipesApi.removeImage(saved.id)
    } catch {
      imageFailed = true
    }
    if (imageFailed) showToast(t('toast.imageFailed'), 'error')
    else showToast(t(user.isAdmin ? (data.id ? 'toast.recipeUpdated' : 'toast.recipeCreated') : 'toast.sentForApproval'), 'success')
    setEditing(null)
    load()
  }

  // ADMIN: הוספת תמונות להמחשה למתכונים בלי תמונה (ראו stockPhotos.js)
  const [filling, setFilling] = useState(false)
  const noPhoto = user.isAdmin ? recipes.filter(needsPhoto) : []
  const fillPhotos = async () => {
    if (!await ask({ message: t('photos.confirm', { n: noPhoto.length }), ok: t('dialog.add') })) return
    setFilling(true)
    let ok = 0
    for (const r of noPhoto) {
      try { await recipesApi.update(r.id, { ...r, imageUrl: photoUrl(r) }); ok++ } catch { /* ממשיכים לבא */ }
    }
    await load()
    setFilling(false)
    showToast(t('photos.done', { n: ok, total: noPhoto.length }), ok === noPhoto.length ? 'success' : 'error')
  }

  // ADMIN: אישור / דחייה של מתכון שממתין
  const handleStatus = async (recipe, approve) => {
    try {
      if (approve) await recipesApi.approve(recipe.id)
      else await recipesApi.reject(recipe.id)
      showToast(t(approve ? 'toast.approved' : 'toast.rejected', { title: recipe.title }), 'success')
      await load()
    } catch {
      showToast(t('toast.saveFailed'), 'error')
    }
  }

  // תגובות: כתיבה, אישור (ADMIN) ומחיקה
  const addComment = async (recipeId, text) => {
    try {
      await commentsApi.add(recipeId, text)
    } catch {
      showToast(t('comments.sendFailed'), 'error')
      return false
    }
    showToast(t(user.isAdmin ? 'comments.sent' : 'comments.sentForApproval'), 'success')
    await loadComments()
    return true
  }
  const approveComment = async (c) => {
    try {
      await commentsApi.approve(c.id)
      showToast(t('comments.approved'), 'success')
      await loadComments()
    } catch {
      showToast(t('toast.saveFailed'), 'error')
    }
  }
  const deleteComment = async (c) => {
    if (!await ask({ message: t('comments.confirmDelete'), ok: t('dialog.delete'), danger: true })) return
    try {
      await commentsApi.remove(c.id)
      showToast(t('comments.deleted'), 'success')
      await loadComments()
    } catch {
      showToast(t('toast.deleteFailed'), 'error')
    }
  }
  const commentProps = { user, onApprove: approveComment, onDelete: deleteComment }
  const feedProps = {
    ...commentProps,
    titleOf: (id) => recipes.find((r) => r.id === id)?.title || '',
    onOpen: setViewingId,
  }
  const openTab = (id) => {
    setView(id)
    if (id === 'comments' || id === 'pending') loadComments() // תגובות חדשות מופיעות בלי לרענן את האתר
  }

  // ייבוא מקובץ Word: מתכון אחד נשמר מיד; כמה מתכונים (או קובץ ארוך) עוברים קודם במסך בדיקה
  const [importTexts, setImportTexts] = useState(null)
  const handleWordImport = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = '' // מאפשר לבחור שוב את אותו קובץ
    if (!file) return
    setImporting(true)
    try {
      const texts = await readWordFile(file)
      if (texts.length > 1 || texts[0].split('\n').length > 40) setImportTexts(texts)
      else await saveImported([{ id: 0, data: parseRecipeText(texts[0]) }])
    } catch (err) {
      showToast(t(err.message === 'format' ? 'toast.importFormat' : 'toast.importReadFailed'), 'error')
    } finally {
      setImporting(false)
    }
  }

  // מתכונים שמורים שלי שנראים כמו כמה מתכונים יחד: מציעים לפצל אותם באותו מסך בדיקה
  const [notJoined, setNotJoined] = useState(() => {
    try { return JSON.parse(localStorage.getItem('recipe_hub_not_joined')) || [] } catch { return [] }
  })
  const [splitting, setSplitting] = useState(null)
  const joined = useMemo(
    () => recipes.filter((r) => r.owner === user.username && !notJoined.includes(r.id))
      .map((recipe) => ({ recipe, texts: splitSavedRecipe(recipe) }))
      .filter((x) => x.texts.length > 1),
    [recipes, user.username, notJoined]
  )
  const keepJoined = () => {
    const ids = [...notJoined, splitting.recipe.id]
    localStorage.setItem('recipe_hub_not_joined', JSON.stringify(ids))
    setNotJoined(ids)
    setSplitting(null)
  }
  const saveSplit = async (batch) => {
    const saved = await saveImported(batch)
    // המתכון המאוחד נמחק רק אחרי שכל החלקים נשמרו
    if (saved.length === batch.length) {
      try {
        await recipesApi.remove(splitting.recipe.id)
      } catch {
        showToast(t('toast.deleteFailed'), 'error')
      }
      setSplitting(null)
      await load()
    }
    return saved
  }

  // שומר את המתכונים שיובאו ומחזיר את המזהים של אלה שנשמרו
  const saveImported = async (batch) => {
    setImporting(true)
    const saved = []
    for (const { id, data } of batch) {
      try {
        saved.push({ id, recipe: await recipesApi.create(data) })
      } catch {
        // ממשיכים לשאר המתכונים; בסוף מדווחים כמה נשמרו
      }
    }
    setImporting(false)
    const all = saved.length === batch.length
    const pendingNote = user.isAdmin || !saved.length ? '' : ` — ${t('toast.sentForApproval')}`
    if (!saved.length) showToast(t('toast.saveFailed'), 'error')
    else if (batch.length === 1) {
      const { title, category: cat } = saved[0].recipe
      showToast(t('toast.importSuccess', { title, category: t(`cat.${cat}`) }) + pendingNote, 'success')
    } else {
      showToast(t(all ? 'toast.importMany' : 'toast.importPartial', { count: saved.length, total: batch.length }) + pendingNote,
        all ? 'success' : 'error')
    }
    if (saved.length) {
      await load()
      if (!user.isAdmin) setView('mine') // כדי שהמשתמש יראה את המתכונים שלו שממתינים לאישור
      if (batch.length === 1) setViewingId(saved[0].recipe.id)
    }
    if (all) setImportTexts(null)
    return saved.map((x) => x.id)
  }

  const handleDelete = async (recipe) => {
    if (!await ask({ message: t('confirm.delete', { title: recipe.title }), ok: t('dialog.delete'), danger: true })) return
    try {
      await recipesApi.remove(recipe.id)
      showToast(t('toast.recipeDeleted'), 'success')
      load()
    } catch {
      showToast(t('toast.deleteFailed'), 'error')
    }
  }

  // ייצוא לחוברת: המתכונים שמוצגים כרגע (בלי סינון = כולם), רק כאלה שפורסמו
  const exportBooklet = async () => {
    const list = filtered.filter(isPublished)
    if (list.length === 0) {
      showToast(t('booklet.empty'), 'error')
      return
    }
    const title = await ask({ message: t('booklet.askTitle'), ok: t('dialog.create'), value: t('booklet.defaultTitle') })
    if (title === null) return // ביטול
    printBooklet(list, t, lang, title.trim() || t('booklet.defaultTitle'))
  }

  const canModify = (recipe) => user.isAdmin || recipe.owner === user.username
  const viewing = recipes.find((r) => r.id === viewingId) || null
  const doPrint = (r) => printRecipe(r, t, lang)

  return (
    <div className="app">
      <header className="topbar">
        <div className="topbar-inner">
          <button className="brand" onClick={() => { setView('all'); clearFilters() }}>
            <span className="brand-logo">🍳</span>
            <span className="brand-text">
              <strong>Recipe Hub</strong>
              <small>{t('brand.tagline')}</small>
            </span>
          </button>

          <nav className="tabs" aria-label={t('view.nav')}>
            {tabs.map((tab) => (
              <button
                key={tab.id}
                className={`tab ${view === tab.id ? 'active' : ''} ${tab.alert ? 'alert' : ''}`}
                onClick={() => openTab(tab.id)}
                aria-current={view === tab.id ? 'page' : undefined}
              >
                <span className="tab-icon">{tab.icon}</span>
                {tab.label}
                <span className="tab-count">{counts[tab.id]}</span>
              </button>
            ))}
          </nav>

          <div className="topbar-actions">
            <button className="btn-primary" onClick={() => setEditing({})}>{t('action.newRecipe')}</button>
            <LanguageSelect compact />
            <UserMenu
              user={user}
              theme={theme}
              importing={importing}
              onToggleTheme={onToggleTheme}
              onProfile={() => setProfileOpen(true)}
              onImport={() => fileInput.current?.click()}
              onExport={exportBooklet}
              photosMissing={noPhoto.length}
              fillingPhotos={filling}
              onFillPhotos={fillPhotos}
              onUsers={() => setUsersOpen(true)}
              onLogout={onLogout}
            />
            <input
              ref={fileInput}
              type="file"
              accept=".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
              style={{ display: 'none' }}
              onChange={handleWordImport}
            />
          </div>
        </div>
      </header>

      <main className="content">
        <section className="page-head">
          <div>
            <h1>{t(`view.${view}`)}</h1>
            <p>{t(`view.${view}Sub`, { n: view === 'comments' ? feed.length : filtered.length, c: pendingComments.length })}</p>
          </div>
          {view !== 'pending' && view !== 'comments' && (
            <div className="page-actions">
              <button className="btn-ghost" onClick={() => fileInput.current?.click()} disabled={importing}>
                {importing ? t('action.pleaseWait') : t('action.importWord')}
              </button>
              <button className="btn-ghost" onClick={exportBooklet} title={t('booklet.hint')}>
                📚 {t('booklet.button')}
              </button>
            </div>
          )}
        </section>

        {joined.length > 0 && view !== 'comments' && (
          <div className="joined-note">
            <span>🔎 {t('split.found', { title: joined[0].recipe.title, n: joined[0].texts.length })}</span>
            <button className="btn-primary" onClick={() => setSplitting(joined[0])}>{t('split.open')}</button>
          </div>
        )}

        {view === 'pending' && pendingComments.length > 0 && (
          <section className="comment-feed">
            <h2>💬 {t('comments.pendingTitle')}</h2>
            <CommentList comments={pendingComments} {...feedProps} />
          </section>
        )}

        {view === 'comments' && (feed.length > 0 ? (
          <section className="comment-feed"><CommentList comments={feed} {...feedProps} /></section>
        ) : (
          <div className="state empty">
            <div className="empty-icon">💬</div>
            <h3>{t(comments ? 'comments.empty' : 'comments.loadFailed')}</h3>
            {comments
              ? <button className="btn-primary" onClick={() => setView('all')}>{t('view.all')}</button>
              : <button className="btn-ghost" onClick={loadComments}>{t('comments.retry')}</button>}
          </div>
        ))}

        {view !== 'comments' && <section className="filters">
          <div className="filters-row">
            <div className="search-box">
              <span aria-hidden="true">🔍</span>
              <input
                placeholder={t('toolbar.search')}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                aria-label={t('toolbar.search')}
              />
            </div>
            <div className="search-box kitchen-box" title={t('kitchen.label')}>
              <span aria-hidden="true">🧺</span>
              <input
                value={kitchen}
                onChange={(e) => setKitchen(e.target.value)}
                placeholder={t('kitchen.placeholderLong')}
                aria-label={t('kitchen.label')}
              />
            </div>
            {sources.length > 0 && (
              <select className="source-select" value={source} onChange={(e) => setSource(e.target.value)} aria-label={t('filter.source')}>
                <option value="All">📖 {t('filter.allSources')}</option>
                {sources.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            )}
            {hasFilters && (
              <button className="btn-link" onClick={clearFilters}>✕ {t('filter.clear')}</button>
            )}
          </div>
          <div className="chips" role="group" aria-label={t('form.category')}>
            {categories.map((c) => (
              <button
                key={c}
                className={`chip ${category === c ? 'active' : ''}`}
                style={category === c && c !== 'All' ? { background: categoryColor(c), borderColor: categoryColor(c) } : undefined}
                onClick={() => setCategory(c)}
              >
                {c !== 'All' && <span className="chip-emoji">{categoryEmoji(c)}</span>}
                {catLabel(c)}
              </button>
            ))}
          </div>
        </section>}

        {view === 'comments' ? null : loading ? (
          <div className="grid">
            {Array.from({ length: 6 }, (_, i) => <div key={i} className="card skeleton" />)}
          </div>
        ) : filtered.length === 0 && view === 'pending' && pendingComments.length > 0 ? null : filtered.length === 0 ? (
          <div className="state empty">
            <div className="empty-icon">{view === 'pending' ? '🎉' : '🍽️'}</div>
            <h3>{t(view === 'pending' ? 'state.noPending' : 'state.empty')}</h3>
            {hasFilters ? (
              <button className="btn-ghost" onClick={clearFilters}>{t('filter.clear')}</button>
            ) : view !== 'pending' && (
              <button className="btn-primary" onClick={() => setEditing({})}>{t('state.createFirst')}</button>
            )}
          </div>
        ) : (
          <>
            <div className="grid">
              {pageItems.map((r) => (
                <RecipeCard
                  key={r.id}
                  recipe={r}
                  onView={() => setViewingId(r.id)}
                  onToggleFavorite={toggleFavorite}
                  onRate={handleRate}
                  matchCount={kitchenItems.length ? countKitchenMatches(r, kitchenItems) : 0}
                  kitchenTotal={kitchenItems.length}
                  onApprove={view === 'pending' ? (x) => handleStatus(x, true) : null}
                  onReject={view === 'pending' ? (x) => handleStatus(x, false) : null}
                />
              ))}
            </div>

            {pageCount > 1 && (
              <div className="pagination">
                <button className="btn-ghost" disabled={page === 1} onClick={() => setPage((p) => p - 1)}>
                  {t('page.prev')}
                </button>
                {pageButtons.map((n) => (
                  <button
                    key={n}
                    className={`page-num ${n === page ? 'active' : ''}`}
                    onClick={() => setPage(n)}
                  >
                    {n}
                  </button>
                ))}
                <button className="btn-ghost" disabled={page === pageCount} onClick={() => setPage((p) => p + 1)}>
                  {t('page.next')}
                </button>
                <span className="page-of">{t('page.of', { n: page, total: pageCount })}</span>
              </div>
            )}
          </>
        )}
      </main>

      <footer className="footer">
        <span>🍳 Recipe Hub</span>
        <span>{t('footer.text')}</span>
        <span>© {new Date().getFullYear()}</span>
      </footer>

      {viewing && (
        <RecipeDetailModal
          recipe={viewing}
          canModify={canModify(viewing)}
          isAdmin={user.isAdmin}
          onApprove={(r) => handleStatus(r, true)}
          onReject={(r) => handleStatus(r, false)}
          onClose={() => setViewingId(null)}
          onEdit={(r) => { setViewingId(null); setEditing(r) }}
          onDelete={(r) => { setViewingId(null); handleDelete(r) }}
          onToggleFavorite={toggleFavorite}
          onRate={handleRate}
          onPrint={doPrint}
        >
          <RecipeComments
            key={viewing.id}
            comments={(comments || []).filter((c) => c.recipeId === viewing.id)}
            onAdd={(text) => addComment(viewing.id, text)}
            {...commentProps}
          />
        </RecipeDetailModal>
      )}

      {editing !== null && (
        <RecipeFormModal
          recipe={editing}
          categories={formCategories}
          isAdmin={user.isAdmin}
          onSave={handleSave}
          onClose={() => setEditing(null)}
        />
      )}

      {importTexts && (
        <ImportPreviewModal
          texts={importTexts}
          categories={formCategories}
          saving={importing}
          onSave={saveImported}
          onClose={() => setImportTexts(null)}
        />
      )}

      {splitting && (
        <ImportPreviewModal
          key={splitting.recipe.id}
          texts={splitting.texts}
          categories={formCategories}
          saving={importing}
          replaces={splitting.recipe.title}
          onSave={saveSplit}
          onKeep={keepJoined}
          onClose={() => setSplitting(null)}
        />
      )}

      {dialog}

      {usersOpen && (
        <UsersModal
          me={user.username}
          ask={ask}
          showToast={showToast}
          onChanged={load}
          onClose={() => setUsersOpen(false)}
        />
      )}

      {profileOpen && (
        <ProfileModal
          user={user}
          recipes={recipes}
          onClose={() => setProfileOpen(false)}
          onEditRecipe={(r) => { setProfileOpen(false); setEditing(r) }}
          onDeleteRecipe={(r) => { setProfileOpen(false); handleDelete(r) }}
        />
      )}
    </div>
  )
}
