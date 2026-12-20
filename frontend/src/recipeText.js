// הבנת טקסט של מתכונים: מה כל שורה (כמות / מצרך / פעולה / כותרת), איפה מתחיל מתכון חדש,
// ומה הקטגוריה שלו. הכול רץ בדפדפן, בלי שירות חיצוני.

export const INGREDIENTS_HEADER = /^(ה?מצרכים|ה?רכיבים|ה?מרכיבים|ה?חומרים|ingredients)(?=$|[\s:：\-–.])/i
export const INSTRUCTIONS_HEADER =
  /^(אופן\s*ה?הכנה|הוראות(\s*ה?הכנה)?|שלבי\s*ה?הכנה|דרך\s*ה?הכנה|ה?הכנה|instructions|directions|method|preparation)(?=$|[\s:：\-–.])/i
export const DESCRIPTION_HEADER = /^(תיאור|הקדמה|description)(?=$|[\s:：\-–.])/i
export const META_LINE = /^(ה?מתכון\s+של|של\s+מי(\s+המתכון)?|מקור(\s+המתכון)?|מאת|recipe\s+(of|by|from)|source|קטגוריה|category|זמן\s*הכנה|זמן|prep\s*time|time|מנות|כמות|servings)\s*[:：]/i

export const clean = (s) => (s || '').replace(/[״”“]/g, '"').replace(/[׳’‘`]/g, "'").replace(/\s+/g, ' ').trim()
const isLetter = (ch) => !!ch && /[a-z\u05d0-\u05ea]/i.test(ch)
const END = "(?=$|[^א-תa-z'\"])"
const words = (s) => s.split(/\s+/).filter(Boolean).length

// ---------- סוגי שורות ----------

const UNITS = 'כוסות|כוסית|כוס|כפיות|כפית|כפות|כף|קילו|ק"ג|גרם|גר\'|ג\'|ליטר|מ"ל|סמ"ק|חבילות|חבילה|חבילת|חב\'|שקיות|שקית|שקיק|מיכל|גביע|קופסאות|קופסה|קופסת|צרור|שיני|שן|גבעולי|גבעול|פחית|חפיסה|חפיסת|קמצוץ|קורט'
const STARTS_WITH_NUMBER = /^(כ-?\s?)?[\d½¼¾⅓⅔⅛]/
const NUMBERED_STEP = /^\d{1,2}\s*[.)]\s*[^\d\s]/
const STARTS_WITH_UNIT = new RegExp(`^(${UNITS}|חצי|רבע|שליש|שלושת|מעט|טיפה|טיפת|כמה)${END}`, 'i')
const HAS_UNIT = new RegExp(`(^|\\s)(${UNITS}|cups?|tbsp|tsp|grams?|oz)${END}`, 'i')
const INGREDIENT_WORD = new RegExp(`^(מלח|פלפל|סוכר|שמן|קמח|ביצה|ביצים|חלמונים|חלבונים|שומשום|מרגרינה|חמאה|חלב|מים|שוקולד|קקאו|וניל|תמצית|מחית|אבקת|שמרים|דבש|קינמון|ציפורן|בצל|בצלים|שום|פטרוזיליה|שמיר|כוסברה|לימון|מיץ|עגבניות|עגבנייה|מלפפון|מלפפונים|גזר|חציל|חצילים|פירורי|פרורי|קורנפלקס|אגוזים|שקדים|צימוקים|קוקוס|סודה|ריץ'|שמנת|גבינה|יוגורט|ריבה|ריבת|פודינג|אינסטנט|מיונז|חרדל|קטשופ|חומץ|פפריקה|כורכום|כמון|תבלינים|סילאן|קפה|נוגט|אורז|זיתים|טונה|salt|pepper|sugar|oil|flour|eggs?|water|milk|butter|vanilla|garlic|onion|mustard|paprika)${END}`, 'i')

const VERBS = [
  // הווה רבים
  'אופים|טוחנים|שמים|יוצרים|לשים|חותכים|קוצצים|יוצקים|שופכים|בוחשים|טורפים|קורצים|נועצים|פותחים|סוגרים|לוקחים|צולים|פורסים|פורשים|קולפים|עושים|זורים|טובלים|שוטפים|סוחטים|כותשים|צריך|צריכים|יש|ניתן|אפשר',
  // מקור
  'לה[א-ת]{2,}|לערבב|לבשל|לאפות|לטגן|לקרר|לשפוך|לחתוך|לקצוץ|לבחוש|לשים|לפזר|לחמם|לצפות|לטבול|לרדד|למרוח|לכדרר|ללוש|לטרוף|לסנן|לקלף|לגרר|לגלגל|לשמור|לפתוח|לתת|לתבל|לזלף|לקפל|לסדר|לחלק|ליצור|לצלות|לשטוף|לכסות|למלא|לעבד|למחוץ|לרסק|לסחוט|לשטח|לכבות|לחכות|לאדות|לצקת|לחרוץ|לקשט|לשלב|לשמן',
  // ציווי
  'ערבבי|הקציפי|הוסיפי|הוסיפו|חממי|המיסי|צרי|טגני|אפי|בשלי|שפכי|פזרי|טבלי|פרסי|בדקי|הכיני|הכניסי|קצצי|חתכי|טרפי|לושי|רדדי|קררי|הניחי|מרחי|יצקי|סנני|קלפי|גלגלי|ערבב|הוסף|הקצף|חמם|בשל|טגן|ערבבו|הקציפו|חממו|אפו|בשלו|טגנו',
  'mix|add|bake|cook|stir|combine|pour|heat|preheat|whisk|beat|boil|fry|chop|cut|place|serve|knead|roll|spread|melt|blend|put|cover|remove|simmer|sift|let',
].join('|')
// "מערבבים", "מקציפים"... אבל לא שמות כמו "מקרונים"
const PRESENT = "(?!מצרכים|מרכיבים|מקרונים|מאפים|מרקים|ממתקים|ממרחים|ממולאים|מתוקים|מלוחים|מסוכרים|מטוגנים)מ[א-ת]{2,}ים"
const CONTEXT = 'אחרי|לאחר|כאשר|בקערה|בקערת|בסיר|במיקסר|במחבת|בתנור|עד'
const VERB_START = new RegExp(`^[.\\-•*]*\\s*(\\d+\\s*[.)]\\s*)?ו?(${VERBS}|${PRESENT}|${CONTEXT})${END}`, 'i')
const VERB_ANY = new RegExp(`(^|[\\s,:.])ו?(${VERBS}|${PRESENT})${END}`, 'i')
const CLOSING = /^(ל?בתי?אבון|בהצלחה|bon app|enjoy)/i

const isHeader = (t, re) => t.length < 40 && re.test(t.replace(/^[.\-•*\s]+/, ''))

/** closing / ingHeader / insHeader / meta / sub (שורה שנגמרת בנקודתיים) / number / ingredient / step / other */
export function lineKind(raw) {
  const t = clean(raw)
  if (CLOSING.test(t)) return 'closing'
  if (isHeader(t, INGREDIENTS_HEADER)) return 'ingHeader'
  if (isHeader(t, INSTRUCTIONS_HEADER)) return 'insHeader'
  if (META_LINE.test(t)) return 'meta'
  if (/^\d+[.)]?$/.test(t)) return 'number'
  if (/[:：]$/.test(t) && t.length < 60) return 'sub'
  if (NUMBERED_STEP.test(t)) return VERB_ANY.test(t) || t.length > 40 ? 'step' : 'ingredient'
  if (t.length < 90 && (STARTS_WITH_NUMBER.test(t) || STARTS_WITH_UNIT.test(t))) return 'ingredient'
  if (VERB_START.test(t) || t.length > 75) return 'step'
  if (t.length > 35 && VERB_ANY.test(t)) return 'step'
  if (t.length < 60 && HAS_UNIT.test(t)) return 'ingredient'
  if (words(t) <= 4 && INGREDIENT_WORD.test(t)) return 'ingredient'
  return 'other'
}

// ---------- קטגוריה לפי סוג המנה ----------

const CATEGORY_DISHES = {
  Bread: "לחם, לחמי, לחמים, לחמניות, לחמניה, לחמנייה, לחמניית, חלה, חלות, פיתה, פיתות, לאפה, פוקאצ'ה, פוקצ'ה, בגט, באגט, בייגל, בייגלה, בייגלס, בייגל'ס, בייגלים, כעכים, פיצה, פיצות, בורקס, בורקסים, מלאווח, ג'חנון, קובנה, קרואסון, קרואסונים, מאפה, מאפים, גריסיני, קרקרים, טורטייה, bread, challah, rolls, buns, focaccia, baguette, bagel, bagels, pita, pizza, croissants",
  Cake: "עוגה, עוגת, עוגות, לחם בננות, טורט, מאפינס, מאפין, קאפקייק, קאפקייקס, רולדה, רולדת, רולדת שוקולד, בבקה, קראנץ, קראנץ', בראוניס, בראוני, בלונדיז, לקח, שטרודל, שושני שמרים, שבלולי קינמון, cake, cakes, cheesecake, banana bread, muffin, muffins, cupcake, cupcakes, brownies, babka, roulade",
  Cookies: "עוגיות, עוגיה, עוגייה, עוגיית, ביסקוטי, ביסקוויטים, רוגלך, רוגלעך, רוגעלך, מקרון, מקרונים, אלפחורס, אוזני המן, דובשניות, מנדלברויט, נשיקות, מרנג, פתי פור, cookie, cookies, biscuits, biscotti, macarons, rugelach, shortbread",
  Dessert: "קינוח, קינוחים, קינוח שוקולד, מוס, מוס שוקולד, גלידה, גלידת, גלידת שוקולד, פאי, טארט, טארטלטים, פודינג, קרם ברולה, סורבה, קראמבל, קרמבל, מלבי, טירמיסו, פנה קוטה, פבלובה, אקלר, אקלרים, פחזניות, סופגניות, סופגניה, סלט פירות, קומפוט, פנקייק, פנקייקים, וופל, וופלים, חטיפי, חטיפים, שקדים מסוכרים, אגוזים מסוכרים, אגוזים מקורמלים, סוכריות, מרשמלו, גרנולה, שלגונים, קרמל, ריבה, ריבת, dessert, mousse, ice cream, pie, tart, pudding, sorbet, tiramisu, donuts, pancakes, waffles, jam, candied almonds",
  Chocolate: "שוקולד, שוקולדים, כדורי שוקולד, טראפל, טראפלס, פרלין, פרלינים, פאדג', נוגט, ממרח שוקולד, פצפוצי, פצפוצים, פצפוצי שוקולד, פצפוצי אורז, רוזטות, נקניק שוקולד, חלבה, חלווה, chocolate, chocolates, truffles, pralines, fudge, chocolate balls",
  Salad: "סלט, סלטי, סלטים, קולסלאו, טאבולה, חומוס, טחינה, מטבוחה, רוטב לסלט, ויניגרט, מיונז, ממרח, ממרחים, כרוב כבוש, חמוצים, סלסה, גוואקמולי, salad, salads, coleslaw, hummus, tahini, dressing, salad sauce, salad dressing, vinaigrette, dip",
  Stew: "תבשיל, תבשילי, תבשילים, חמין, צ'ולנט, טשולנט, גולש, קדרה, קדירה, קדרת, מרק, מרקים, עוף, כנפיים, כרעיים, פרגיות, שניצל, שניצלים, שניצלונים, בשר, צלי, אסאדו, רולדת בשר, רולדת עוף, פאי בשר, קבב, קציצות, קציצת, קציצות דגים, כדורי בשר, דג, דגי, דגים, סלמון, גפילטע פיש, גפילטפיש, אורז, פסטה, ספגטי, לזניה, אטריות, פתיתים, קוסקוס, קוגל, פשטידה, פשטידת, פשטידות, קיש, שקשוקה, ממולאים, ממולא, תפוחי אדמה, תפו\"א, פירה, לביבות, לביבה, פלאפל, ירקות בתנור, חציל, חצילים, פרוסות חציל, מוקפץ, stew, soup, chicken, beef, meat, meatballs, schnitzel, roast, casserole, goulash, cholent, rice, pasta, kugel, quiche, fish, salmon, potatoes, shakshuka, latkes",
  Other: "בלינצ'ס, בלינצס, קרפ, קרפים, חביתיות, חביתה, שייק, משקה, לימונדה, תבלין, blintzes, crepes, smoothie, omelette",
}
const DISHES = Object.entries(CATEGORY_DISHES).flatMap(([category, names]) =>
  names.split(',').map((n) => ({ category, term: clean(n).toLowerCase() })))

// מילים שהן גם מצרך: לבדן בתוך רשימת מצרכים הן לא שם של מתכון
const ALSO_INGREDIENT = new Set(["שוקולד", "נוגט", "חלבה", "חלווה", "אורז", "פסטה", "אטריות", "פתיתים", "עוף", "בשר", "טחינה", "מיונז", "חומוס", "ריבה", "ריבת", "תפוחי אדמה", 'תפו"א', "חציל", "חצילים", "לחם", "ביסקוויטים", "פודינג", "דג", "דגים", "דגי", "סלמון", "קרמל", "גרנולה", "פצפוצי", "פצפוצים", "פצפוצי אורז", "גלידה", "גלידת", "תבלין", "חמוצים", "מרשמלו", "סוכריות", "chocolate", "rice", "pasta", "chicken", "beef", "meat", "fish", "salmon", "potatoes", "tahini", "jam", "bread"])

const stripLead = (t) => t.replace(/^(מתכון|recipe)\s*[:：\-–]\s*/i, '').replace(/^מתכון\s+ל(?=[א-ת]{2})/, '').replace(/^recipe for\s+/i, '')

/** שם המנה שמופיע בכותרת: { category, term, start } או null. */
function findDish(title) {
  const text = stripLead(clean(title)).toLowerCase().replace(/\([^)]*\)/g, ' ').split(/ (?:with|in) /)[0].trim()
  const hebrew = /[\u05d0-\u05ea]/.test(text)
  let best = null
  for (const { category, term } of DISHES) {
    for (let i = text.indexOf(term); i !== -1; i = text.indexOf(term, i + 1)) {
      const before = text[i - 1]
      const startOk = !isLetter(before) || (/[הו]/.test(before) && !isLetter(text[i - 2]))
      const after = text[i + term.length]
      if (!startOk || isLetter(after) || after === "'") continue
      // בעברית סוג המנה בהתחלה ("עוגת שוקולד"), באנגלית בסוף ("Chocolate cake")
      const rank = hebrew ? -i : i + term.length
      if (!best || rank > best.rank || (rank === best.rank && term.length > best.term.length)) {
        best = { category, term, rank, start: i }
      }
    }
  }
  return best
}

export function detectCategory(title, text = '') {
  const dish = findDish(title)
  if (dish) return dish.category
  // השם לא מגלה: מסיקים מהמצרכים ומאופן ההכנה
  const body = clean(text).toLowerCase()
  const has = (...list) => list.some((w) => body.includes(w))
  const sweet = has('סוכר', 'דבש', 'sugar', 'honey')
  const savory = has('בצל', 'שום', 'מרק', 'פפריקה', 'כמון', 'onion', 'garlic', 'paprika')
  const flour = has('קמח', 'flour')
  if (flour && has('שמרים', 'yeast') && !has('קקאו', 'וניל', 'שוקולד')) return 'Bread'
  if (sweet && !savory) {
    if (flour && has('קורצים', 'לקרוץ', 'עיגולים', 'כדורים')) return 'Cookies'
    if (flour) return 'Cake'
    if (has('שוקולד', 'chocolate')) return 'Chocolate'
    return 'Dessert'
  }
  if (savory && has('לבשל', 'מבשלים', 'בשלי', 'לטגן', 'מטגנים', 'טגני', 'תנור', 'סיר', 'מחבת', 'cook', 'bake', 'fry')) return 'Stew'
  if (has('חסה', 'מלפפון', 'מיונז', 'lettuce', 'cucumber', 'mayo')) return 'Salad'
  if (savory) return 'Stew'
  return 'Other'
}

// ---------- איפה מתחיל מתכון חדש ----------

// חלקים של מתכון, שנראים כמו כותרת אבל אינם מתכון חדש
const COMPONENT = new RegExp(`^(ל|ה|ול)?(קרם|ציפוי|צפוי|בצק|מלית|מילוי|גנאש|שכבה|שכבת|קישוט|סירופ|בסיס|בלילה|קצף|פירורים|הגשה|רוטב|טיפ|הערה|הערות)${END}`)

// "עוגת שכבות (רותי)" ← של מי המתכון. לא כל סוגריים הם שם: "(פרווה)", "(20 יחידות)"
const NOT_A_SOURCE = /\d|פרווה|חלבי|בשרי|ללא|בלי|לא |כשר|פסח|יחידות|מנות|טעים|קל|מהיר|מומלץ|אפשר|לטיגון|רשות|optional|parve|dairy/i
export function splitTitle(raw) {
  const t = stripLead(clean(raw)).replace(/^[-•*.\s]+/, '')
  const m = t.match(/^(.{2,}?)\s*\(([^()]{2,60})\)\s*[.:]?$/)
  if (m && !NOT_A_SOURCE.test(m[2])) return { title: m[1].trim(), source: m[2].trim() }
  return { title: t.replace(/\s*[:：]$/, ''), source: '' }
}

const MAX_TITLE = 70

function looksLikeTitle(b, kind) {
  const t = clean(b.text)
  // "שקדים מסוכרים" מתחיל במצרך, אבל הביטוי כולו הוא שם של מנה
  const dish = kind === 'ingredient' && !STARTS_WITH_UNIT.test(t) ? findDish(t) : null
  const dishName = dish && dish.start === 0 && dish.term.includes(' ') && !ALSO_INGREDIENT.has(dish.term)
  if (kind === 'ingredient' ? !(b.strong || dishName) : kind !== 'other') return false
  if (t.length > MAX_TITLE || t.length < 2 || /[.,;:：!\-–]$/.test(t) || /^[(\d]/.test(t) || words(t) > 10) return false
  return isLetter(t[0]) && !COMPONENT.test(t) && !DESCRIPTION_HEADER.test(t)
}

// אחרי שם של מתכון באים מצרכים (אולי אחרי שורת תיאור או "מקציפים:")
function ingredientsFollow(kinds, lines, i) {
  let seen = 0
  for (let j = i + 1; j < lines.length && seen < 5; j++, seen++) {
    if (kinds[j] === 'ingredient' || kinds[j] === 'ingHeader') return true
    if (kinds[j] === 'closing' || kinds[j] === 'insHeader') return false
    if (kinds[j] === 'step' && clean(lines[j].text).length > 35) return false
  }
  return false
}

/**
 * מחלק שורות למתכונים. lines = [{ text, heading, gap, brk }]
 * heading = מודגש או בסגנון כותרת, gap = שורה ריקה לפניה, brk = מעבר עמוד או --- לפניה.
 */
export function findRecipeStarts(input) {
  const gapsUseful = input.filter((b) => b.gap).length < input.length * 0.4
  const boldUseful = input.filter((b) => b.heading).length < input.length * 0.4
  const lines = input.map((b) => {
    const heading = boldUseful && b.heading
    const gap = gapsUseful && b.gap
    return { ...b, heading, gap, strong: heading && (gap || b.brk) }
  })
  const kinds = lines.map((b) => lineKind(b.text))
  const anyIngredients = kinds.some((k) => k === 'ingredient' || k === 'ingHeader')
  const starts = [0]

  for (let i = 1; i < lines.length; i++) {
    const b = lines[i]
    if (b.brk && !anyIngredients && i - starts[starts.length - 1] >= 2) { starts.push(i); continue }
    if (!looksLikeTitle(b, kinds[i]) || !ingredientsFollow(kinds, lines, i)) continue

    const from = starts[starts.length - 1]
    const soFar = kinds.slice(from, i)
    const dish = findDish(b.text)
    const dishFirst = !!dish && (dish.start <= 1 || !/[\u05d0-\u05ea]/.test(b.text))
    const strongDish = dishFirst && !(ALSO_INGREDIENT.has(dish.term))
    const hasIngredients = soFar.some((k) => k === 'ingredient')
    if (!hasIngredients) {
      // כותרת של הקובץ כולו ("המתכונים של סבתא") ואז שם המתכון הראשון
      const onlyHeading = soFar.length <= 2 && soFar.every((k) => k === 'other') && !lines.slice(from, i).some((x) => findDish(x.text))
      if (onlyHeading && (strongDish || b.heading)) starts.push(i)
      continue
    }

    const styled = b.heading || b.gap || b.brk
    const named = !!splitTitle(b.text).source // (שם) בסוף השורה
    const prev = kinds[i - 1]
    const prevText = clean(lines[i - 1].text)
    let isNew
    if (prev === 'sub' || prev === 'ingHeader' || prev === 'insHeader' || /[:\-–]$/.test(prevText)) {
      isNew = b.brk || (b.heading && strongDish)
    } else if (prev === 'ingredient' || prev === 'number') {
      // באמצע רשימת מצרכים צריך סימן חזק יותר
      isNew = b.brk || b.heading || named || kinds[i + 1] === 'ingHeader' || (b.gap && (dishFirst || !INGREDIENT_WORD.test(clean(b.text))))
        || (strongDish && (words(b.text) >= 2 || words(prevText) > 0 && !soFar.includes('step') && soFar.length >= 4))
    } else {
      isNew = styled || named || dishFirst || prev === 'closing' || /[.!]$/.test(prevText) || kinds[i + 1] === 'ingHeader'
    }
    if (isNew) starts.push(i)
  }

  // כותרת הקובץ, בלי מצרכים ובלי הכנה, אינה מתכון
  return starts.filter((s, n) => {
    const end = starts[n + 1] ?? lines.length
    return starts.length === 1 || end - s > 2 || kinds.slice(s, end).some((k) => k === 'ingredient' || k === 'step')
  })
}

/** נקודת החיתוך בין מצרכים להכנה כשאין כותרות: כמה שפחות פעולות לפניה וכמה שפחות מצרכים אחריה. */
export function splitIngredientsAndSteps(lines) {
  const kinds = lines.map(lineKind)
  const stepCost = (k, t) => (k === 'step' ? (clean(t).length > 35 ? 2.5 : 0.8) : k === 'closing' ? 2 : 0)
  let best = 0
  let cost = kinds.filter((k) => k === 'ingredient').length
  let min = cost
  kinds.forEach((k, i) => {
    cost += k === 'ingredient' ? -1 : stepCost(k, lines[i])
    if (cost < min || (cost === min && k === 'ingredient')) { min = cost; best = i + 1 }
  })
  // מצרך לא מוכר בסוף הרשימה ("קישוא"), לפני הפעולה הראשונה
  let end = best
  while (end < lines.length && kinds[end] === 'other' && words(clean(lines[end])) <= 3 && !/[.,!]$/.test(clean(lines[end]))) end++
  if (kinds[end] === 'step') best = end
  return [lines.slice(0, best), lines.slice(best)]
}
