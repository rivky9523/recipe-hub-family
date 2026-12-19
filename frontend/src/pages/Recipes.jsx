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

const PAGE_SIZE = 9

export default function Recipes({ user, onLogout, showToast, theme, onToggleTheme }) {
  const { t, lang } = useLang()
  const [recipes, setRecipes] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')
  const [favOnly, setFavOnly] = useState(false)
  const [mineOnly, setMineOnly] = useState(false)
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

  const categories = useMemo(() => {
    const set = new Set(recipes.map((r) => r.category).filter(Boolean))
    return ['All', ...Array.from(set).sort()]
  }, [recipes])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return recipes.filter((r) => {
      const matchesCat = category === 'All' || r.category === category
      const matchesFav = !favOnly || r.favorite
      const matchesMine = !mineOnly || r.owner === user.username
      const matchesText =
        !q ||
        r.title?.toLowerCase().includes(q) ||
        r.description?.toLowerCase().includes(q) ||
        r.ingredients?.toLowerCase().includes(q)
      return matchesCat && matchesFav && matchesMine && matchesText
    })
  }, [recipes, search, category, favOnly, mineOnly, user.username])

  // עימוד
  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const pageItems = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
  useEffect(() => { setPage(1) }, [search, category, favOnly, mineOnly])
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
        showToast(t('toast.recipeUpdated'), 'success')
      } else {
        await recipesApi.create(data)
        showToast(t('toast.recipeCreated'), 'success')
      }
      setEditing(null)
      load()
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
      showToast(t('toast.importSuccess', { title: saved.title, category: t(`cat.${saved.category}`) }), 'success')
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
