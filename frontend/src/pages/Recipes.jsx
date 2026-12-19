import { useState, useEffect, useMemo, useRef } from 'react'
import { recipesApi } from '../api'
import RecipeCard from '../components/RecipeCard'
import RecipeFormModal from '../components/RecipeFormModal'
import RecipeDetailModal from '../components/RecipeDetailModal'
import ProfileModal from '../components/ProfileModal'
import Avatar from '../components/Avatar'
import LanguageSelect from '../components/LanguageSelect'
import { printRecipe } from '../print'
import { useLang } from '../i18n.jsx'
import { parseWordFile } from '../wordImport'
import { allCategories } from '../categories'
import { isPending, isRejected } from '../recipeRules'
import { printBooklet } from '../booklet'

const PAGE_SIZE = 9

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
  const [recipes, setRecipes] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')
  const [favOnly, setFavOnly] = useState(false)
  const [mineOnly, setMineOnly] = useState(false)
  const [source, setSource] = useState('All') // של מי המתכון
  const [pendingOnly, setPendingOnly] = useState(false) // ADMIN: רק מתכונים שממתינים לאישור
  const [kitchen, setKitchen] = useState('') // מה יש לי במטבח
  const [page, setPage] = useState(1)
  const [profileOpen, setProfileOpen] = useState(false)
  const [editing, setEditing] = useState(null) // recipe object, or {} for new, or null = closed
  const [viewingId, setViewingId] = useState(null) // id של המתכון בתצוגת פירוט
  const [importing, setImporting] = useState(false)
  const fileInput = useRef(null)

  const load = async () => {
    setLoading(true)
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
      const matchesFav = !favOnly || r.favorite
      const matchesMine = !mineOnly || r.owner === user.username
      const matchesText =
        !q ||
        r.title?.toLowerCase().includes(q) ||
        r.description?.toLowerCase().includes(q) ||
        r.ingredients?.toLowerCase().includes(q)
      const matchesSource = source === 'All' || r.source?.trim() === source
      const matchesPending = !pendingOnly || isPending(r)
      const matchesKitchen = kitchenItems.length === 0 || countKitchenMatches(r, kitchenItems) > 0
      return matchesCat && matchesFav && matchesMine && matchesText && matchesSource && matchesKitchen && matchesPending
    })
    // במצב "מה יש לי במטבח" — המתכונים שמשתמשים בהכי הרבה מהמצרכים שלי קודם
    if (kitchenItems.length) {
      list.sort((a, b) => countKitchenMatches(b, kitchenItems) - countKitchenMatches(a, kitchenItems))
    }
    return list
  }, [recipes, search, category, favOnly, mineOnly, user.username, source, kitchenItems, pendingOnly])

  // עימוד
  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const pageItems = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
  useEffect(() => { setPage(1) }, [search, category, favOnly, mineOnly, source, kitchen, pendingOnly])
  const pendingCount = useMemo(() => recipes.filter(isPending).length, [recipes])
  useEffect(() => { if (page > pageCount) setPage(pageCount) }, [page, pageCount])

  const stats = useMemo(() => ({
    total: recipes.length,
    favorites: recipes.filter((r) => r.favorite).length,
    mine: recipes.filter((r) => r.owner === user.username).length,
  }), [recipes, user.username])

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

  const handleSave = async (data) => {
    try {
      if (data.id) {
        await recipesApi.update(data.id, data)
        showToast(t(user.isAdmin ? 'toast.recipeUpdated' : 'toast.sentForApproval'), 'success')
      } else {
        await recipesApi.create(data)
        showToast(t(user.isAdmin ? 'toast.recipeCreated' : 'toast.sentForApproval'), 'success')
      }
      setEditing(null)
      load()
    } catch {
      showToast(t('toast.saveFailed'), 'error')
    }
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

  // ייבוא מתכון מקובץ Word: מזהים את החלקים והקטגוריה ושומרים אוטומטית
  const handleWordImport = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = '' // מאפשר לבחור שוב את אותו קובץ
    if (!file) return
    setImporting(true)
    try {
      let data
      try {
        data = await parseWordFile(file)
      } catch (err) {
        showToast(t(err.message === 'format' ? 'toast.importFormat' : 'toast.importReadFailed'), 'error')
        return
      }
      const saved = await recipesApi.create(data)
      showToast(t('toast.importSuccess', { title: saved.title, category: t(`cat.${saved.category}`) })
        + (user.isAdmin ? '' : ` — ${t('toast.sentForApproval')}`), 'success')
      await load()
      setViewingId(saved.id)
    } catch {
      showToast(t('toast.saveFailed'), 'error')
    } finally {
      setImporting(false)
    }
  }

  const handleDelete = async (recipe) => {
    if (!window.confirm(t('confirm.delete', { title: recipe.title }))) return
    try {
      await recipesApi.remove(recipe.id)
      showToast(t('toast.recipeDeleted'), 'success')
      load()
    } catch {
      showToast(t('toast.deleteFailed'), 'error')
    }
  }

  // ייצוא לחוברת: המתכונים שמוצגים כרגע (בלי סינון = כולם), רק כאלה שפורסמו
  const exportBooklet = () => {
    const list = filtered.filter((r) => !isPending(r) && !isRejected(r))
    if (list.length === 0) {
      showToast(t('booklet.empty'), 'error')
      return
    }
    const title = window.prompt(t('booklet.askTitle'), t('booklet.defaultTitle'))
    if (title === null) return // ביטול
    printBooklet(list, t, lang, title.trim() || t('booklet.defaultTitle'))
  }

  const canModify = (recipe) => user.isAdmin || recipe.owner === user.username
  const viewing = recipes.find((r) => r.id === viewingId) || null
  const doPrint = (r) => printRecipe(r, t, lang)

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">🍳 Recipe Hub</div>
        <div className="user-area">
          <span className="stat-pill" title={t('stat.total')}>🍴 {stats.total}</span>
          <span className="stat-pill" title={t('stat.mine')}>👤 {stats.mine}</span>
          <span className="stat-pill" title={t('stat.favorites')}>❤️ {stats.favorites}</span>
          <LanguageSelect />
          <button className="btn-icon" onClick={onToggleTheme} title={t('nav.toggleTheme')} aria-label={t('nav.toggleTheme')}>
            {theme === 'dark' ? '☀️' : '🌙'}
          </button>
          <span className={`role-badge ${user.isAdmin ? 'admin' : 'user'}`}>
            {user.isAdmin ? t('role.admin') : t('role.user')}
          </span>
          <button className="profile-btn" onClick={() => setProfileOpen(true)} title={t('nav.profile')}>
            <Avatar name={user.username} size={32} />
            <span className="username">{user.username}</span>
          </button>
          <button className="btn-ghost" onClick={onLogout}>{t('nav.logout')}</button>
        </div>
      </header>

      <main className="content">
        <div className="toolbar">
          <div className="toolbar-left">
            <h2>{t('toolbar.heading')}</h2>
            <span className="count-pill">{filtered.length}</span>
          </div>
          <div className="toolbar-right">
            <input
              className="search"
              placeholder={t('toolbar.search')}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <select value={category} onChange={(e) => setCategory(e.target.value)}>
              {categories.map((c) => (
                <option key={c} value={c}>{catLabel(c)}</option>
              ))}
            </select>
            {sources.length > 0 && (
              <select value={source} onChange={(e) => setSource(e.target.value)} title={t('filter.source')}>
                <option value="All">📖 {t('filter.allSources')}</option>
                {sources.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            )}
            {user.isAdmin && pendingCount > 0 && (
              <button
                className={`btn-toggle pending-toggle ${pendingOnly ? 'active' : ''}`}
                onClick={() => setPendingOnly((v) => !v)}
              >
                ⏳ {t('filter.pending', { n: pendingCount })}
              </button>
            )}
            <button
              className={`btn-toggle ${favOnly ? 'active' : ''}`}
              onClick={() => setFavOnly((v) => !v)}
              title={t('filter.favorites')}
            >
              {favOnly ? '❤️' : '🤍'} {t('filter.favorites')}
            </button>
            <button
              className={`btn-toggle ${mineOnly ? 'active-blue' : ''}`}
              onClick={() => setMineOnly((v) => !v)}
              title={t('filter.mine')}
            >
              👤 {t('filter.mine')}
            </button>
            <button className="btn-ghost" onClick={exportBooklet} title={t('booklet.hint')}>
              📚 {t('booklet.button')}
            </button>
            <input
              ref={fileInput}
              type="file"
              accept=".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
              style={{ display: 'none' }}
              onChange={handleWordImport}
            />
            <button
              className="btn-ghost"
              onClick={() => fileInput.current?.click()}
              disabled={importing}
              title={t('action.importWordHint')}
            >
              {importing ? t('action.pleaseWait') : t('action.importWord')}
            </button>
            <button className="btn-primary" onClick={() => setEditing({})}>
              {t('action.newRecipe')}
            </button>
          </div>
        </div>

        <div className="kitchen-bar">
          <label htmlFor="kitchen">🧺 {t('kitchen.label')}</label>
          <input
            id="kitchen"
            value={kitchen}
            onChange={(e) => setKitchen(e.target.value)}
            placeholder={t('kitchen.placeholder')}
          />
          {kitchen && (
            <button className="btn-ghost" onClick={() => setKitchen('')}>{t('kitchen.clear')}</button>
          )}
        </div>

        {loading ? (
          <div className="state">{t('state.loading')}</div>
        ) : filtered.length === 0 ? (
          <div className="state empty">
            <div className="empty-icon">🍽️</div>
            <p>{t('state.empty')}</p>
            <button className="btn-primary" onClick={() => setEditing({})}>
              {t('state.createFirst')}
            </button>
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
                />
              ))}
            </div>

            {pageCount > 1 && (
              <div className="pagination">
                <button className="btn-ghost" disabled={page === 1} onClick={() => setPage((p) => p - 1)}>
                  {t('page.prev')}
                </button>
                {Array.from({ length: pageCount }, (_, i) => i + 1).map((n) => (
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
              </div>
            )}
          </>
        )}
      </main>

      <footer className="footer">🍳 Recipe Hub · {new Date().getFullYear()}</footer>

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
        />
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
