import { LANGUAGES } from './i18n.jsx'
import { BUILTIN_CATEGORIES } from './categories'
import { imageSrc } from './imageTools'
import { textDir } from './textDir'

// חוברת מתכונים להדפסה / שמירה כ-PDF: עמוד שער, תוכן עניינים לפי קטגוריות,
// וכל מתכון בעמוד משלו.
function esc(s) {
  return String(s ?? '').replace(/[&<>"]/g, (c) =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])
  )
}

// סדר הקטגוריות בחוברת: הקבועות לפי הסדר שלהן, אחריהן קטגוריות שנוספו, ו"אחר" בסוף
function categoryOrder(c) {
  if (c === 'Other') return 1000
  const i = BUILTIN_CATEGORIES.indexOf(c)
  return i === -1 ? 500 : i
}

export function groupByCategory(recipes) {
  const groups = new Map()
  for (const r of recipes) {
    const c = r.category || 'Other'
    if (!groups.has(c)) groups.set(c, [])
    groups.get(c).push(r)
  }
  return Array.from(groups.entries())
    .sort(([a], [b]) => categoryOrder(a) - categoryOrder(b) || a.localeCompare(b))
    .map(([category, list]) => [category, list.sort((a, b) => a.title.localeCompare(b.title))])
}

export function printBooklet(recipes, t, lang, bookTitle) {
  const w = window.open('', '_blank', 'width=820,height=900')
  if (!w) {
    alert(t('print.popupBlocked'))
    return
  }
  const dir = (LANGUAGES.find((l) => l.code === lang) || {}).dir || 'ltr'
  const groups = groupByCategory(recipes)
  const date = new Date().toLocaleDateString(lang === 'he' ? 'he-IL' : lang)

  // מספור רץ של המתכונים, כדי שתוכן העניינים יפנה למספר המתכון
  let n = 0
  const numbered = groups.map(([category, list]) => [category, list.map((r) => ({ r, num: ++n }))])

  const toc = numbered.map(([category, list]) => `
    <div class="toc-cat">
      <h3>${esc(t(`cat.${category}`))} <span>(${list.length})</span></h3>
      <ol>
        ${list.map(({ r, num }) => `<li><a href="#r${num}"><span class="num">${num}</span> ${esc(r.title)}</a></li>`).join('')}
      </ol>
    </div>`).join('')

  const pages = numbered.map(([category, list]) => list.map(({ r, num }) => {
    const rdir = textDir(r.title, r.description, r.ingredients, r.instructions) || dir
    const time = r.prepTimeMinutes != null ? `⏱ ${esc(t('card.minutes', { n: r.prepTimeMinutes }))}` : ''
    return `
    <section class="recipe" id="r${num}">
      <div class="recipe-head">
        <span class="badge">${esc(t(`cat.${category}`))}</span>
        <span class="num-big">${num}</span>
      </div>
      <h2 dir="${rdir}">${esc(r.title)}</h2>
      <div class="meta">
        ${r.source ? `<span>📖 ${esc(t('card.source', { source: r.source }))}</span>` : ''}
        ${time ? `<span>${time}</span>` : ''}
      </div>
      ${imageSrc(r) ? `<img src="${esc(new URL(imageSrc(r), window.location.href).href)}" alt="" onerror="this.remove()">` : ''}
      ${r.description ? `<p class="desc" dir="${rdir}">${esc(r.description)}</p>` : ''}
      <div class="cols" dir="${rdir}">
        ${r.ingredients ? `<div class="ing"><h4>${esc(t('card.ingredients'))}</h4><p>${esc(r.ingredients)}</p></div>` : ''}
        ${r.instructions ? `<div class="ins"><h4>${esc(t('card.instructions'))}</h4><p>${esc(r.instructions)}</p></div>` : ''}
      </div>
    </section>`
  }).join('')).join('')

  w.document.write(`<!doctype html>
<html lang="${esc(lang)}" dir="${dir}"><head><meta charset="utf-8"><title>${esc(bookTitle)}</title>
<style>
  @import url('https://fonts.googleapis.com/css2?family=Rubik:wght@400;500;600;700&display=swap');
  @page { size: A4; margin: 18mm 16mm; }
  * { box-sizing: border-box; }
  body { font-family: 'Rubik', 'Segoe UI', system-ui, sans-serif; color: #1f2430; margin: 0 auto; max-width: 720px; padding: 0 20px; }
  .cover { min-height: 92vh; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; page-break-after: always; }
  .cover .logo { font-size: 90px; }
  .cover h1 { font-size: 44px; margin: 18px 0 8px; color: #ea580c; }
  .cover .sub { color: #6b7280; font-size: 18px; }
  .cover .line { width: 120px; height: 4px; background: #ea580c; border-radius: 4px; margin: 22px auto; }
  .toc { page-break-after: always; padding-top: 10px; }
  .toc h1 { color: #ea580c; font-size: 30px; border-bottom: 3px solid #ea580c; padding-bottom: 8px; }
  .toc-cat { break-inside: avoid; margin-bottom: 14px; }
  .toc-cat h3 { margin: 16px 0 6px; font-size: 19px; }
  .toc-cat h3 span { color: #9ca3af; font-weight: 400; font-size: 14px; }
  .toc ol { list-style: none; padding: 0; margin: 0; columns: 2; column-gap: 28px; }
  .toc li { padding: 4px 0; border-bottom: 1px dotted #d1d5db; break-inside: avoid; }
  .toc a { color: inherit; text-decoration: none; }
  .num { display: inline-block; min-width: 26px; color: #ea580c; font-weight: 700; }
  .recipe { page-break-before: always; padding-top: 6px; }
  .recipe-head { display: flex; justify-content: space-between; align-items: center; }
  .badge { background: #ea580c; color: #fff; border-radius: 999px; padding: 4px 14px; font-size: 13px; font-weight: 600; }
  .num-big { font-size: 30px; font-weight: 700; color: #fde3d3; }
  .recipe h2 { font-size: 32px; margin: 10px 0 6px; }
  .meta { color: #6b7280; font-size: 14px; display: flex; gap: 18px; flex-wrap: wrap; margin-bottom: 10px; }
  .recipe img { width: 100%; max-height: 260px; object-fit: cover; border-radius: 14px; margin: 8px 0 12px; }
  .desc { font-style: italic; color: #4b5563; }
  .cols { display: grid; grid-template-columns: 1fr 1.6fr; gap: 26px; margin-top: 8px; }
  .cols > div:only-child { grid-column: 1 / -1; }
  h4 { color: #ea580c; font-size: 15px; margin: 6px 0; border-bottom: 2px solid #fde3d3; padding-bottom: 4px; }
  p { white-space: pre-line; line-height: 1.7; margin: 6px 0; }
  .ing p { background: #fff7f1; border-radius: 10px; padding: 10px 12px; }
  @media print { a { color: inherit; } }
</style></head><body>
  <div class="cover">
    <div class="logo">🍳</div>
    <h1>${esc(bookTitle)}</h1>
    <div class="line"></div>
    <div class="sub">${esc(t('booklet.count', { n: recipes.length }))}</div>
    <div class="sub">${esc(date)}</div>
  </div>
  <div class="toc">
    <h1>${esc(t('booklet.toc'))}</h1>
    ${toc}
  </div>
  ${pages}
  <script>window.onload = function(){ setTimeout(function(){ window.print(); }, 500); };</script>
</body></html>`)
  w.document.close()
}
