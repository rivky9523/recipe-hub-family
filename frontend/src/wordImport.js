// ייבוא מתכון מקובץ Word (.docx): חילוץ טקסט, זיהוי חלקי המתכון וקטגוריה.

// כותרות של חלקים במסמך (עברית + אנגלית).
// במקום \b (שלא מזהה אותיות עבריות) בודקים שאחרי המילה בא סוף שורה / רווח / נקודתיים.
const INGREDIENTS_HEADER = /^(ה?מצרכים|ה?רכיבים|חומרים|ingredients)(?=$|[\s:：\-–.])/i
const INSTRUCTIONS_HEADER =
  /^(אופן\s*ה?הכנה|הוראות(\s*ה?הכנה)?|שלבי\s*ה?הכנה|ה?הכנה|instructions|directions|method|preparation)(?=$|[\s:：\-–.])/i
const DESCRIPTION_HEADER = /^(תיאור|הקדמה|description)(?=$|[\s:：\-–.])/i
const META_LINE = /^(ה?מתכון\s+של|של\s+מי(\s+המתכון)?|מקור(\s+המתכון)?|מאת|recipe\s+(of|by|from)|source|קטגוריה|category|זמן\s*הכנה|זמן|prep\s*time|time|מנות|כמות|servings)\s*[:：]/i

// מילות מפתח לכל קטגוריה (הערכים תואמים לקטגוריות של האתר — categories.js)
const CATEGORY_KEYWORDS = {
  Bread: ['לחם', 'לחמים', 'חלה', 'חלות', 'לחמניות', 'לחמניה', 'פיתה', 'פיתות', 'פוקאצ', 'בגט', 'באגט', 'בייגל',
    'מאפה שמרים', 'bread', 'challah', 'rolls', 'focaccia', 'baguette', 'bagel', 'pita'],
  Cake: ['עוגה', 'עוגת', 'עוגות', 'טורט', 'מאפינס', 'מאפין', 'קאפקייק', 'רולדה', 'בבקה', 'cake', 'muffin',
    'cupcake', 'babka', 'roulade'],
  Cookies: ['עוגיות', 'עוגיה', 'עוגייה', 'ביסקוטי', 'ביסקוויט', 'רוגלך', 'מקרון', 'cookie', 'cookies',
    'biscuit', 'biscotti', 'macaron'],
  Dessert: ['קינוח', 'קינוחים', 'מוס', 'גלידה', 'פאי', 'טארט', 'פודינג', 'קרם', 'סורבה', 'פרווה מוקצף',
    'dessert', 'mousse', 'ice cream', 'pie', 'tart', 'pudding', 'sorbet'],
  Chocolate: ['שוקולד', 'שוקולדים', 'טראפל', 'כדורי שוקולד', 'פרלינים', 'פרלין', 'ממרח שוקולד',
    'chocolate', 'truffle', 'praline', 'fudge'],
  Salad: ['סלט', 'סלטים', 'ויניגרט', 'salad', 'vinaigrette'],
  Stew: ['תבשיל', 'תבשילים', 'חמין', "צ'ולנט", 'גולש', 'קדרה', 'מרק', 'עוף', 'בשר', 'קציצות', 'צלי',
    'אורז', 'פסטה', 'שקשוקה', 'stew', 'soup', 'chicken', 'beef', 'meat', 'casserole', 'goulash', 'roast'],
}

const VALID_CATEGORIES = ['Bread', 'Cake', 'Cookies', 'Dessert', 'Chocolate', 'Salad', 'Stew', 'Other']
const HEBREW_CATEGORY = {
  'לחם': 'Bread', 'לחמים': 'Bread', 'עוגה': 'Cake', 'עוגות': 'Cake', 'עוגיה': 'Cookies', 'עוגיות': 'Cookies',
  'קינוח': 'Dessert', 'קינוחים': 'Dessert', 'שוקולד': 'Chocolate', 'שוקולדים': 'Chocolate',
  'סלט': 'Salad', 'סלטים': 'Salad', 'תבשיל': 'Stew', 'תבשילים': 'Stew', 'אחר': 'Other',
}

function countOccurrences(text, word) {
  let count = 0
  let i = text.indexOf(word)
  while (i !== -1) {
    count++
    i = text.indexOf(word, i + word.length)
  }
  return count
}

export function detectCategory(title, text) {
  const t = title.toLowerCase()
  const body = text.toLowerCase()
  let best = 'Other'
  let bestScore = 0
  for (const [cat, words] of Object.entries(CATEGORY_KEYWORDS)) {
    // מילה בכותרת שווה הרבה יותר ממילה בגוף המתכון, ומילה בתחילת הכותרת
    // (סוג המנה: "מרק עוף", "עוגת שוקולד") שווה יותר מכולן
    const score = words.reduce((s, w) =>
      s + (t.startsWith(w) ? 20 : 0) + countOccurrences(t, w) * 5 + countOccurrences(body, w), 0)
    if (score > bestScore) {
      bestScore = score
      best = cat
    }
  }
  return best
}

export function detectPrepTime(lines) {
  const parse = (s) => {
    let minutes = 0
    const h = s.match(/(\d+(?:[.,]\d+)?)\s*(שעות|hours?|hrs?)/i)
    if (h) minutes += Math.round(parseFloat(h[1].replace(',', '.')) * 60)
    else if (/שעתיים/.test(s)) minutes += 120
    else if (/(^|\s)(כ?שעה|an? hour)(\s|$|\.)/i.test(s)) minutes += 60
    if (/וחצי/.test(s) && minutes) minutes += 30
    const m = s.match(/(\d+)\s*(דקות|דק['׳]?|minutes?|mins?)/i)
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

  const title = lines[0].replace(/^(מתכון|recipe)\s*[:：\-–]\s*/i, '').slice(0, 150)
  const sections = { description: [], ingredients: [], instructions: [] }
  let current = 'description'
  let explicitCategory = null
  let source = ''

  for (let line of lines.slice(1)) {
    if (META_LINE.test(line)) {
      const [key, ...rest] = line.split(/[:：]/)
      const value = rest.join(':').trim()
      if (/של|מקור|מאת|recipe|source/i.test(key)) {
        source = value.slice(0, 100)
      } else if (/קטגוריה|category/i.test(key)) {
        const en = VALID_CATEGORIES.find((c) => c.toLowerCase() === value.toLowerCase())
        explicitCategory = en || HEBREW_CATEGORY[value] || value.slice(0, 40) || null
      }
      continue
    }
    // שורה קצרה שמתחילה בכותרת חלק = מעבר לחלק חדש
    for (const [name, re] of [['ingredients', INGREDIENTS_HEADER], ['instructions', INSTRUCTIONS_HEADER], ['description', DESCRIPTION_HEADER]]) {
      if (re.test(line) && line.length < 40) {
        current = name
        const rest = stripHeader(line, re)
        if (rest) sections[name].push(rest)
        line = null
        break
      }
    }
    if (line) sections[current].push(line)
  }

  // אין כותרות במסמך: שורות קצרות = מצרכים, שורות ארוכות = הוראות
  if (!sections.ingredients.length && !sections.instructions.length && sections.description.length) {
    const all = sections.description
    sections.description = []
    for (const l of all) (l.length <= 45 ? sections.ingredients : sections.instructions).push(l)
  }

  const text = lines.join('\n')
  return {
    title,
    description: sections.description.join('\n'),
    ingredients: sections.ingredients.join('\n'),
    instructions: sections.instructions.join('\n'),
    source,
    category: explicitCategory || detectCategory(title, text),
    prepTimeMinutes: detectPrepTime(lines),
    imageUrl: '',
  }
}

// ---------- כמה מתכונים בקובץ אחד ----------

// שורת הפרדה שכותבים ידנית: --- / *** / ___ / ===
const SEPARATOR_LINE = /^[-–—_*=~•·]{3,}$/
const SECTION_HEADERS = [INGREDIENTS_HEADER, INSTRUCTIONS_HEADER, DESCRIPTION_HEADER]
const isSectionHeader = (text) => text.length < 40 && SECTION_HEADERS.some((re) => re.test(text))
const isIngredientsHeader = (text) => text.length < 40 && INGREDIENTS_HEADER.test(text)

const hasContent = (chunk) => chunk.filter((b) => b.text).length >= 2

// מחלק את המסמך למתכונים. blocks = [{ text, heading, sep }]
// 1. אם יש מעברי עמוד או שורות הפרדה (---) ― מחלקים לפיהם.
// 2. אחרת, אם יש כמה כותרות "מצרכים" ― כל אחת היא מתכון; שם המתכון הוא הכותרת שלפניה.
// 3. אחרת ― מתכון אחד.
export function splitRecipeBlocks(blocks) {
  const items = blocks
    .map((b) => ({ ...b, text: (b.text || '').trim() }))
    .map((b) => (SEPARATOR_LINE.test(b.text) ? { text: '', sep: true } : b))
    .filter((b) => b.sep || b.text)

  // 1. מפרידים מפורשים
  if (items.some((b) => b.sep)) {
    const chunks = [[]]
    for (const b of items) {
      if (b.sep) chunks.push([])
      else chunks[chunks.length - 1].push(b)
    }
    // מתכון שנמשך על שני עמודים (מעבר עמוד באמצע המתכון): אם בקובץ יש כותרות "מצרכים",
    // חלק בלי כותרת כזו הוא המשך של המתכון הקודם ולא מתכון חדש
    const parts = chunks.filter((c) => c.length)
    const hasIng = (c) => c.some((b) => isIngredientsHeader(b.text))
    const merged = []
    for (const c of parts) {
      if (merged.length && parts.some(hasIng) && !hasIng(c)) merged[merged.length - 1].push(...c)
      else merged.push([...c])
    }
    // בתוך כל חלק אפשר שיהיו עוד כמה מתכונים בלי הפרדה ― בודקים גם אותו
    return merged.filter(hasContent).flatMap(splitByIngredients)
  }
  return splitByIngredients(items)
}

function splitByIngredients(lines) {
  const anchors = lines.map((b, i) => (isIngredientsHeader(b.text) ? i : -1)).filter((i) => i >= 0)
  if (anchors.length < 2) return hasContent(lines) ? [toText(lines)] : []

  // 2. איפה מתחיל כל מתכון: הולכים אחורה מכותרת "מצרכים" עד שם המתכון
  const starts = anchors.map((anchor, k) => {
    const lowest = k === 0 ? 0 : anchors[k - 1] + 1
    // כותרת מעוצבת (Heading) שאינה כותרת של חלק ― זה כמעט בוודאות שם המתכון
    for (let i = anchor - 1; i >= lowest; i--) {
      if (lines[i].heading && !isSectionHeader(lines[i].text) && !/[:：]$/.test(lines[i].text)) return i
      if (INSTRUCTIONS_HEADER.test(lines[i].text) && lines[i].text.length < 40) break
    }
    if (k === 0) return 0 // המתכון הראשון בלי כותרת מעוצבת: מתחילים מתחילת הקובץ, כמו בקובץ של מתכון אחד
    let i = anchor - 1
    // מדלגים על שורות כמו "המתכון של:", "קטגוריה:"
    while (i > lowest && META_LINE.test(lines[i].text)) i--
    // אם יש כותרת "תיאור" ― השם הוא השורה שלפניה
    if (i > lowest && DESCRIPTION_HEADER.test(lines[i].text) && lines[i].text.length < 40) i--
    // שורת תיאור ארוכה, ולפניה שורה קצרה שלא נגמרת בנקודה (כמו שלב הכנה) ― הקצרה היא השם
    else if (i > lowest && lines[i].text.length > 40 && lines[i - 1].text.length <= 40
      && !/[.:：!?]$/.test(lines[i - 1].text) && !META_LINE.test(lines[i - 1].text)) i--
    return Math.max(i, lowest)
  })
  const recipes = starts.map((s, k) => lines.slice(s, starts[k + 1] ?? lines.length))
  return recipes.filter(hasContent).map(toText)
}

function toText(chunk) {
  return chunk.map((b) => b.text).join('\n')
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
      } else if (el.children.length) walk(el)
      else pushText(el.textContent, false)
    }
  }
  walk(doc.body)
  return out
}

// מחזיר מערך של מתכונים (אחד או יותר)
export async function parseWordFile(file) {
  if (!/\.docx$/i.test(file.name)) throw new Error('format')
  // טעינה עצלה: הספרייה נטענת רק כשמייבאים קובץ
  const mammoth = (await import('mammoth/mammoth.browser.js')).default
  const { value } = await mammoth.convertToHtml(
    { arrayBuffer: await file.arrayBuffer() },
    { styleMap: ["br[type='page'] => hr"], convertImage: mammoth.images.imgElement(() => ({ src: '' })) },
  )
  const texts = splitRecipeBlocks(htmlToBlocks(value))
  if (!texts.length) throw new Error('empty')
  return texts.map(parseRecipeText)
}
