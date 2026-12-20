// קריאת טקסט מקובץ PDF. ב-PDF אין שורות או פסקאות, רק קטעי טקסט עם מיקום בדף,
// ולכן מרכיבים כאן את השורות מחדש (כולל סדר נכון של עברית ומספרים).

const HEBREW = /[\u05d0-\u05ea]/g
const HAS_HEBREW = /[\u05d0-\u05ea]/
const LATIN = /[a-z]/gi
const PAGE_NUMBER = /^(?:עמוד|page)?\s*[-–]?\s*\d{1,3}\s*[-–]?$/i
const SWAP = { '(': ')', ')': '(', '[': ']', ']': '[' }

const count = (text, re) => (text.match(re) || []).length
const median = (list) => [...list].sort((a, b) => a - b)[Math.floor(list.length / 2)] || 0

// מקבץ קטעים שנמצאים באותו גובה בדף לשורה אחת
function groupLines(items) {
  const lines = []
  for (const it of [...items].sort((a, b) => b.y - a.y)) {
    const line = lines[lines.length - 1]
    if (line && line.y - it.y < Math.max(line.size, it.size) * 0.45) line.items.push(it)
    else lines.push({ y: it.y, size: it.size, items: [it] })
    const cur = lines[lines.length - 1]
    cur.size = Math.max(cur.size, it.size)
  }
  return lines
}

// מחבר את הקטעים של שורה אחת לפי סדר הקריאה
function lineText(items, rtl) {
  const sorted = [...items].sort((a, b) => a.x - b.x)
  const pieces = []
  const touches = (a, b) => b.x - (a.x + a.width) <= b.size * 0.15
  sorted.forEach((it, i) => {
    const prev = pieces[pieces.length - 1]
    if (!prev) { pieces.push({ str: it.str, end: it.x + it.width, size: it.size }); return }
    const space = it.x - prev.end > it.size * 0.15
    const ltr = (s) => /[0-9a-z]/i.test(s) && !HAS_HEBREW.test(s)
    // בשורה עברית, רק רצף לועזי ("180C", "Corn Flour") נקרא משמאל לימין
    const before = sorted[i - 1]
    const after = sorted[i + 1]
    // סימן שצמוד למספרים משני הצדדים, כמו הלוכסן ב-1/2
    const joins = /^[\\/.,:⁄]$/.test(it.str) && /\d$/.test(prev.str) && after && /^\d/.test(after.str) && touches(before, it) && touches(it, after)
    const together = !rtl || joins || (ltr(prev.str) && ltr(it.str) && (!space || (/[a-z]/i.test(prev.str) && /[a-z]/i.test(it.str))))
    if (together) {
      prev.str += (space ? ' ' : '') + it.str
      prev.end = Math.max(prev.end, it.x + it.width)
    } else pieces.push({ str: it.str, end: it.x + it.width, size: it.size, space })
  })
  let text = ''
  if (rtl) for (let i = pieces.length - 1; i >= 0; i--) text += pieces[i].str + (pieces[i].space ? ' ' : '')
  else text = pieces.map((p) => p.str).join('')
  text = text.replace(/\s+/g, ' ').trim()
  // "3\4" בעברית מוצג הפוך (4\3), ולכן שומרים שבר רגיל
  return rtl ? text.replace(/(\d)\\(\d)/g, '$1/$2') : text
}

// סוגריים בעברית נשמרים ב-PDF לפעמים הפוכים: אם הראשון הוא "סוגר", הופכים את כולם
function fixBrackets(text) {
  return /^[^()[\]]*[)\]].*[([]/.test(text) && HAS_HEBREW.test(text) ? text.replace(/[()[\]]/g, (c) => SWAP[c]) : text
}

/**
 * pages = [[{ str, x, y, width, size, bold }]] ← רשימת שורות [{ text, heading }] כמו בייבוא מ-Word.
 * שורה ריקה = רווח בדף. מעבר עמוד אינו רווח, כדי שמתכון שנמשך לעמוד הבא יישאר אחד.
 */
export function pagesToBlocks(pages) {
  const lines = []
  pages.forEach((items, page) => {
    const visible = items.filter((it) => it.str.trim())
    const pageLines = groupLines(visible).map((l) => {
      const raw = l.items.map((it) => it.str).join(' ')
      const rtl = count(raw, HEBREW) > 0 && count(raw, HEBREW) >= count(raw, LATIN)
      return {
        page, y: l.y, size: l.size, rtl,
        text: lineText(l.items, rtl),
        left: Math.min(...l.items.map((it) => it.x)),
        right: Math.max(...l.items.map((it) => it.x + it.width)),
        bold: l.items.every((it) => it.bold),
      }
    })
    // מספרי עמודים
    if (pages.length > 1) {
      if (PAGE_NUMBER.test(pageLines[pageLines.length - 1]?.text)) pageLines.pop()
      if (PAGE_NUMBER.test(pageLines[0]?.text)) pageLines.shift()
    }
    lines.push(...pageLines)
  })
  if (!lines.length) return []

  const size = median(lines.map((l) => l.size))
  const allBold = lines.every((l) => l.bold)
  const left = Math.min(...lines.map((l) => l.left))
  const right = Math.max(...lines.map((l) => l.right))
  const gaps = lines.slice(1).map((l, i) => (l.page === lines[i].page ? lines[i].y - l.y : 0)).filter((g) => g > 0)
  const spacing = median(gaps)
  // הרווח בין שורות של אותה פסקה; רווח גדול יותר = פסקה חדשה
  const tight = Math.min(...gaps.filter((g) => g > size * 0.9))

  const blocks = []
  lines.forEach((line, i) => {
    const prev = lines[i - 1]
    const gap = prev && prev.page === line.page ? prev.y - line.y : 0
    const blank = gap > Math.max(spacing * 1.5, size * 1.7)
    const heading = line.size > size * 1.15 || (line.bold && !allBold)
    const last = blocks[blocks.length - 1]
    if (blank) blocks.push({ text: '' })
    else if (last && !last.heading && !heading && prev.rtl === line.rtl && gap <= tight * 1.2) {
      // המשך פסקה: השורה הקודמת ארוכה, והמילה הבאה לא הייתה נכנסת בסופה
      const width = prev.right - prev.left
      const room = prev.rtl ? prev.left - left : right - prev.right
      const word = line.text.split(' ')[0].length + 1
      const wordWidth = ((line.right - line.left) / line.text.length) * word
      if (width > (right - left) * 0.6 && room < wordWidth) {
        last.text += ` ${line.text}`
        return
      }
    }
    blocks.push({ text: line.text, heading })
  })
  return blocks.map((b) => ({ ...b, text: fixBrackets(b.text) }))
}

/** קורא את כל הדפים. זורק 'scanned' כשאין בקובץ טקסט (דף סרוק או מצולם). */
export async function readPdfBlocks(pdfjs, data) {
  const task = pdfjs.getDocument({ data, verbosity: 0 })
  try {
    const pdf = await task.promise
    const pages = []
    for (let n = 1; n <= pdf.numPages; n++) {
      const page = await pdf.getPage(n)
      const { items } = await page.getTextContent()
      await page.getOperatorList() // טוען את הגופנים, כדי לדעת מה מודגש
      const isBold = (name) => page.commonObjs.has(name) && /bold|black|heavy/i.test(page.commonObjs.get(name)?.name || '')
      pages.push(items.filter((it) => it.str).map((it) => ({
        str: it.str,
        x: it.transform[4],
        y: it.transform[5],
        width: it.width,
        size: Math.hypot(it.transform[2], it.transform[3]),
        bold: isBold(it.fontName),
      })))
    }
    const text = pages.flat().map((it) => it.str).join('')
    if (count(text, HEBREW) + count(text, LATIN) < 10) throw new Error('scanned')
    return pagesToBlocks(pages)
  } finally {
    await task.destroy()
  }
}
