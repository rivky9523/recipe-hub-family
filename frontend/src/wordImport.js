// ייבוא מתכונים מקובץ Word (.docx): חילוץ הטקסט, חלוקה למתכונים וזיהוי החלקים והקטגוריה.
import {
  INGREDIENTS_HEADER, INSTRUCTIONS_HEADER, DESCRIPTION_HEADER, META_LINE,
  clean, lineKind, detectCategory, findRecipeStarts, splitTitle, splitIngredientsAndSteps,
} from './recipeText.js'

const VALID_CATEGORIES = ['Bread', 'Cake', 'Cookies', 'Dessert', 'Chocolate', 'Salad', 'Stew', 'Other']
const HEBREW_CATEGORY = {
  'לחם': 'Bread', 'לחמים': 'Bread', 'עוגה': 'Cake', 'עוגות': 'Cake', 'עוגיה': 'Cookies', 'עוגיות': 'Cookies',
  'קינוח': 'Dessert', 'קינוחים': 'Dessert', 'שוקולד': 'Chocolate', 'שוקולדים': 'Chocolate',
  'סלט': 'Salad', 'סלטים': 'Salad', 'תבשיל': 'Stew', 'תבשילים': 'Stew', 'אחר': 'Other',
}

export function detectPrepTime(lines) {
  const parse = (s) => {
    let minutes = 0
    const h = s.match(/(\d+(?:[.,]\d+)?)\s*(שעות|hours?|hrs?)/i)
    if (h) minutes += Math.round(parseFloat(h[1].replace(',', '.')) * 60)
    else if (/שעתיים/.test(s)) minutes += 120
    else if (/(^|\s)(כ?שעה|an? hour)(\s|$|\.)/i.test(s)) minutes += 60
    if (/וחצי/.test(s) && minutes) minutes += 30
    const m = s.match(/(\d+)\s*(דקות|דק['׳]?|ד['׳]|minutes?|mins?)/i)
    if (m) minutes += parseInt(m[1], 10)
    return minutes || null
  }
  // קודם שורה שמוגדרת במפורש כזמן הכנה, אחרת סכום הזמנים שמופיעים בהוראות
  const explicit = lines.find((l) => /זמן|prep|total time/i.test(l))
  if (explicit && parse(explicit)) return parse(explicit)
  const total = lines.map(parse).filter(Boolean).reduce((a, b) => a + b, 0)
  return total || null
}

const stripHeader = (line, re) => line.replace(re, '').replace(/^[\s:：\-–]+/, '').trim()

export function parseRecipeText(rawText) {
  const lines = rawText.split(/\r?\n/).map((l) => l.trim()).filter(Boolean)
  if (lines.length === 0) throw new Error('empty')

  const head = splitTitle(lines[0])
  const title = head.title.slice(0, 150)
  const sections = { description: [], ingredients: [], instructions: [] }
  let current = 'description'
  let explicitCategory = null
  let source = head.source
  let hasInstructionsHeader = false
  const notes = []

  for (let line of lines.slice(1)) {
    if (META_LINE.test(line)) {
      const [key, ...rest] = line.split(/[:：]/)
      const value = rest.join(':').trim()
      if (/של|מקור|מאת|recipe|source/i.test(key)) {
        // שם בסוגריים ליד הכותרת וגם שורת מקור: שומרים את שניהם
        source = [...new Set([source, value].filter(Boolean))].join(', ')
      } else if (/קטגוריה|category/i.test(key)) {
        const en = VALID_CATEGORIES.find((c) => c.toLowerCase() === value.toLowerCase())
        explicitCategory = en || HEBREW_CATEGORY[value] || value.slice(0, 40) || null
      } else {
        notes.push(line) // זמן, כמות ומנות: נשמרים בתיאור כמו שנכתבו
      }
      continue
    }
    // שורה קצרה שמתחילה בכותרת חלק = מעבר לחלק חדש
    const bare = line.replace(/^[.\-•*\s]+/, '')
    for (const [name, re] of [['ingredients', INGREDIENTS_HEADER], ['instructions', INSTRUCTIONS_HEADER], ['description', DESCRIPTION_HEADER]]) {
      if (re.test(bare) && bare.length < 40) {
        current = name
        if (name === 'instructions') hasInstructionsHeader = true
        const rest = stripHeader(bare, re)
        if (rest) sections[name].push(rest)
        line = null
        break
      }
    }
    if (line) sections[current].push(line)
  }

  // אין כותרת "מצרכים": המצרכים מתחילים בשורה הראשונה שנראית כמו מצרך (או בכותרת משנה כמו "לבצק:")
  if (!sections.ingredients.length) {
    const all = sections.description
    let first = all.findIndex((l) => lineKind(l) === 'ingredient')
    while (first > 0 && ['sub', 'number'].includes(lineKind(all[first - 1]))) first--
    // פעולה קצרה לפני המצרכים ("להרתיח בסיר רחב-") נשארת איתם, ולא הופכת לתיאור
    while (first > 0 && lineKind(all[first - 1]) === 'step') first--
    if (first >= 0) {
      sections.description = all.slice(0, first)
      sections.ingredients = all.slice(first)
    } else if (!sections.instructions.length) {
      sections.description = []
      sections.instructions = all
    }
  }
  // אין כותרת "אופן הכנה": מפרידים לפי תוכן השורות
  if (!hasInstructionsHeader && sections.ingredients.length) {
    const [ingredients, steps] = splitIngredientsAndSteps(sections.ingredients)
    if (ingredients.length) {
      sections.ingredients = ingredients
      sections.instructions = [...steps, ...sections.instructions]
    }
  }

  return {
    title,
    description: [...sections.description, ...notes].join('\n'),
    ingredients: sections.ingredients.join('\n'),
    instructions: sections.instructions.join('\n'),
    source: source.slice(0, 100),
    category: explicitCategory || detectCategory(title, lines.slice(1).join('\n')),
    prepTimeMinutes: detectPrepTime(lines),
    imageUrl: '',
  }
}

// ---------- כמה מתכונים בקובץ אחד ----------

// שורת הפרדה שכותבים ידנית: --- / *** / ___ / ===
const SEPARATOR_LINE = /^[-–—_*=~•·]{3,}$/

/** מחלק את המסמך למתכונים (טקסט לכל מתכון). blocks = [{ text, heading, sep }], שורה ריקה = רווח. */
export function splitRecipeBlocks(blocks) {
  const lines = []
  let gap = false
  let brk = false
  for (const b of blocks) {
    const text = (b.text || '').trim()
    if (b.sep || SEPARATOR_LINE.test(text)) brk = true
    else if (!clean(text)) gap = true
    else {
      lines.push({ text, heading: !!b.heading, gap, brk })
      gap = false
      brk = false
    }
  }
  if (!lines.length) return []
  const starts = findRecipeStarts(lines)
  return starts.map((s, i) => lines.slice(s, starts[i + 1] ?? lines.length).map((l) => l.text).join('\n'))
}

// HTML (מ-mammoth) ← רשימת בלוקים. <br> בתוך פסקה הופך לשורה חדשה.
function htmlToBlocks(html) {
  const doc = new DOMParser().parseFromString(`<body>${html}</body>`, 'text/html')
  doc.querySelectorAll('br').forEach((br) => br.replaceWith('\n'))
  doc.querySelectorAll('img').forEach((img) => img.remove())
  const out = []
  const pushText = (text, heading) =>
    text.split('\n').forEach((t) => out.push({ text: t, heading }))
  const walk = (node) => {
    for (const el of node.children) {
      const tag = el.tagName
      if (tag === 'HR') out.push({ text: '', sep: true })
      else if (/^H[1-6]$/.test(tag)) pushText(el.textContent, /^H[1-3]$/.test(tag))
      else if (tag === 'P') {
        // פסקה שכולה מודגשת (Bold) ― כנראה שם של מתכון
        const bold = [...el.querySelectorAll('strong')].map((b) => b.textContent).join('').trim()
        pushText(el.textContent, !!bold && bold === el.textContent.trim())
      }
      else if (tag === 'LI') {
        // הטקסט של הפריט עצמו, ואחר כך רשימות פנימיות
        const own = [...el.childNodes].filter((n) => !(n.tagName === 'UL' || n.tagName === 'OL'))
          .map((n) => n.textContent).join('')
        pushText(own, false)
        el.querySelectorAll(':scope > ul, :scope > ol').forEach(walk)
      } else if (tag === 'TR') {
        // שורת טבלה כמו "2 כוסות | קמח" היא שורה אחת; תאים ארוכים נשארים נפרדים
        const cells = [...el.children].map((c) => c.textContent.trim())
        const simple = [...el.children].every((c) => c.children.length <= 1 && !c.querySelector('ul, ol, table') && !c.textContent.includes('\n'))
        if (simple && cells.join(' ').length < 60) pushText(cells.filter(Boolean).join(' '), false)
        else walk(el)
      } else if (el.children.length) walk(el)
      else pushText(el.textContent, false)
    }
  }
  walk(doc.body)
  return out
}

/** מתכון שמור שנראה כמו כמה מתכונים יחד: הטקסט של כל אחד. מתכון רגיל מחזיר רשימה באורך 1. */
export function splitSavedRecipe(recipe) {
  const texts = splitRecipeBlocks(
    [recipe.title, recipe.description, recipe.ingredients, recipe.instructions]
      .filter(Boolean).join('\n').split('\n').map((text) => ({ text }))
  )
  if (texts.length > 1 && recipe.source) {
    const [title, ...rest] = texts[0].split('\n')
    texts[0] = [title, `מקור: ${recipe.source}`, ...rest].join('\n')
  }
  return texts
}

export const isPdf = (file) => /\.pdf$/i.test(file.name)

/** מחזיר את הטקסט של כל מתכון בקובץ Word או PDF (אחד או יותר). */
export async function readRecipeFile(file) {
  if (!isPdf(file) && !/\.docx$/i.test(file.name)) throw new Error('format')
  const texts = splitRecipeBlocks(isPdf(file) ? await pdfBlocks(file) : await wordBlocks(file))
  if (!texts.length) throw new Error('empty')
  return texts
}

// הספריות נטענות רק כשמייבאים קובץ, כדי לא להכביד על האתר
async function pdfBlocks(file) {
  const [pdfjs, { default: PdfWorker }, { readPdfBlocks }] = await Promise.all([
    import('pdfjs-dist/legacy/build/pdf.min.mjs'),
    import('pdfjs-dist/legacy/build/pdf.worker.min.mjs?worker'),
    import('./pdfText'),
  ])
  const worker = new PdfWorker()
  pdfjs.GlobalWorkerOptions.workerPort = worker
  try {
    return await readPdfBlocks(pdfjs, new Uint8Array(await file.arrayBuffer()))
  } finally {
    worker.terminate()
  }
}

async function wordBlocks(file) {
  const mammoth = (await import('mammoth/mammoth.browser.js')).default
  const { value } = await mammoth.convertToHtml(
    { arrayBuffer: await file.arrayBuffer() },
    {
      styleMap: ["br[type='page'] => hr"],
      ignoreEmptyParagraphs: false, // שורה ריקה היא רמז למתכון חדש
      convertImage: mammoth.images.imgElement(() => ({ src: '' })),
    },
  )
  return htmlToBlocks(value)
}
