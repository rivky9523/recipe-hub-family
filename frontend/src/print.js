import { LANGUAGES } from './i18n.jsx'
import { imageSrc } from './imageTools'
import { textDir } from './textDir'

// פותח חלון הדפסה נקי למתכון (מתורגם). מהדיאלוג אפשר "Save as PDF".
function esc(s) {
  return String(s ?? '').replace(/[&<>"]/g, (c) =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])
  )
}

export function printRecipe(recipe, t, lang = 'en') {
  const w = window.open('', '_blank', 'width=720,height=900')
  if (!w) {
    alert(t('print.popupBlocked'))
    return
  }
  const dir = (LANGUAGES.find((l) => l.code === lang) || {}).dir || 'ltr'
  const rdir = textDir(recipe.title, recipe.description, recipe.ingredients, recipe.instructions) || dir
  const stars = recipe.ratingCount > 0
    ? `${'★'.repeat(Math.round(recipe.averageRating))} ${recipe.averageRating.toFixed(1)} (${recipe.ratingCount})`
    : t('card.noRatings')
  const cat = recipe.category ? t(`cat.${recipe.category}`) : ''
  const time = recipe.prepTimeMinutes != null ? t('card.minutes', { n: recipe.prepTimeMinutes }) : ''
  const by = t('card.by', { owner: recipe.owner || '—' })

  w.document.write(`<!doctype html>
<html lang="${esc(lang)}" dir="${dir}"><head><meta charset="utf-8"><title>${esc(recipe.title)} — Recipe Hub</title>
<style>
  @import url('https://fonts.googleapis.com/css2?family=Rubik:wght@400;500;600;700&display=swap');
  body { font-family: 'Rubik', 'Segoe UI', system-ui, sans-serif; color: #1f2430; max-width: 640px; margin: 40px auto; padding: 0 24px; }
  h1 { margin: 0 0 6px; font-size: 30px; }
  .meta { color: #6b7280; font-size: 14px; margin-bottom: 18px; }
  .badge { display: inline-block; background: #ea580c; color: #fff; border-radius: 999px; padding: 3px 12px; font-size: 12px; margin-inline-end: 8px; font-weight: 600; }
  img { width: 100%; max-height: 300px; object-fit: cover; border-radius: 14px; margin: 14px 0; }
  h2 { font-size: 13px; text-transform: uppercase; letter-spacing: .6px; color: #ea580c; margin: 22px 0 6px; }
  p { white-space: pre-line; line-height: 1.6; }
  .foot { margin-top: 36px; color: #9ca3af; font-size: 12px; border-top: 1px solid #e5e7eb; padding-top: 12px; }
</style></head><body>
  <h1 dir="${rdir}">${esc(recipe.title)}</h1>
  <div class="meta">
    ${cat ? `<span class="badge">${esc(cat)}</span>` : ''}
    ${time ? `⏱ ${esc(time)} · ` : ''}${esc(stars)} · ${esc(by)}
  </div>
  ${recipe.source ? `<p><strong>📖 ${esc(t('card.source', { source: recipe.source }))}</strong></p>` : ''}
  ${imageSrc(recipe) ? `<img src="${esc(new URL(imageSrc(recipe), window.location.href).href)}" alt="">` : ''}
  ${recipe.description ? `<p dir="${rdir}">${esc(recipe.description)}</p>` : ''}
  ${recipe.ingredients ? `<h2 dir="${rdir}">${esc(t('card.ingredients'))}</h2><p dir="${rdir}">${esc(recipe.ingredients)}</p>` : ''}
  ${recipe.instructions ? `<h2 dir="${rdir}">${esc(t('card.instructions'))}</h2><p dir="${rdir}">${esc(recipe.instructions)}</p>` : ''}
  <div class="foot">🍳 Recipe Hub</div>
  <script>window.onload = function(){ setTimeout(function(){ window.print(); }, 300); };</script>
</body></html>`)
  w.document.close()
}
