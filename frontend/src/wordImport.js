// ייבוא מתכון מקובץ Word (.docx): חילוץ טקסט, זיהוי חלקי המתכון וקטגוריה.

// כותרות של חלקים במסמך (עברית + אנגלית).
// במקום \b (שלא מזהה אותיות עבריות) בודקים שאחרי המילה בא סוף שורה / רווח / נקודתיים.
const INGREDIENTS_HEADER = /^(ה?מצרכים|ה?רכיבים|חומרים|ingredients)(?=$|[\s:：\-–.])/i
const INSTRUCTIONS_HEADER =
  /^(אופן\s*ה?הכנה|הוראות(\s*ה?הכנה)?|שלבי\s*ה?הכנה|ה?הכנה|instructions|directions|method|preparation)(?=$|[\s:：\-–.])/i
const DESCRIPTION_HEADER = /^(תיאור|הקדמה|description)(?=$|[\s:：\-–.])/i
const META_LINE = /^(ה?מתכון\s+של|של\s+מי(\s+המתכון)?|מקור(\s+המתכון)?|מאת|recipe\s+(of|by|from)|source|קטגוריה|category|זמן\s*הכנה|זמן|prep\s*time|time|מנות|כמות|servings)\s*[:：]/i

// מילות מפתח לכל קטגוריה (הערכים תואמים לקטגוריות של האתר)
const CATEGORY_KEYWORDS = {
  Dessert: ['עוגה', 'עוגת', 'עוגיות', 'עוגיה', 'קינוח', 'שוקולד', 'מוס', 'גלידה', 'פאי', 'טארט', 'בראוניז',
    'מאפינס', 'מאפין', 'רוגלך', 'קרם', 'עוגות', 'פחזניות', 'cake', 'cookie', 'dessert', 'brownie', 'muffin',
    'pie', 'chocolate', 'ice cream', 'tart', 'pudding'],
  Salad: ['סלט', 'ויניגרט', 'salad', 'vinaigrette'],
  Breakfast: ['ארוחת בוקר', 'שקשוקה', 'חביתה', 'פנקייק', 'וופל', 'גרנולה', 'דייסה', 'טוסט', 'ביצה עין',
    'breakfast', 'omelet', 'omelette', 'pancake', 'waffle', 'granola', 'oatmeal', 'shakshuka', 'toast'],
  Dinner: ['ארוחת ערב', 'עוף', 'בשר', 'צלי', 'קציצות', 'דג', 'דגים', 'סלמון', 'פסטה', 'תבשיל', 'חמין',
    "צ'ולנט", 'לזניה', 'שניצל', 'פרגית', 'אסאדו', 'dinner', 'chicken', 'beef', 'meat', 'fish', 'salmon',
    'pasta', 'lasagna', 'steak', 'roast', 'stew', 'burger'],
  Lunch: ['ארוחת צהריים', 'מרק', 'כריך', 'סנדוויץ', 'קיש', 'פשטידה', 'חומוס', 'lunch', 'soup', 'sandwich',
    'quiche', 'wrap'],
}

const VALID_CATEGORIES = ['Breakfast', 'Lunch', 'Dinner', 'Salad', 'Dessert', 'Other']
const HEBREW_CATEGORY = {
  'ארוחת בוקר': 'Breakfast', 'בוקר': 'Breakfast', 'צהריים': 'Lunch', 'ארוחת צהריים': 'Lunch',
  'ערב': 'Dinner', 'ארוחת ערב': 'Dinner', 'עיקרית': 'Dinner', 'מנה עיקרית': 'Dinner',
  'סלט': 'Salad', 'סלטים': 'Salad', 'קינוח': 'Dessert', 'קינוחים': 'Dessert', 'אחר': 'Other',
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
        explicitCategory = en || HEBREW_CATEGORY[value] || null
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

export async function parseWordFile(file) {
  if (!/\.docx$/i.test(file.name)) throw new Error('format')
  // טעינה עצלה: הספרייה נטענת רק כשמייבאים קובץ
  const mammoth = (await import('mammoth/mammoth.browser.js')).default
  const { value } = await mammoth.extractRawText({ arrayBuffer: await file.arrayBuffer() })
  return parseRecipeText(value)
}
