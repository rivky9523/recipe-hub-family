// כיוון הטקסט של המתכון עצמו, בלי קשר לשפת האתר: מתכון באנגלית מוצג משמאל לימין
// גם כשהאתר בעברית (אחרת "1/2 cup oil" מופיע הפוך), ולהפך.
// מחזיר undefined כשאין אותיות, ואז נשאר הכיוון של האתר.
export function textDir(...texts) {
  const text = texts.filter(Boolean).join(' ')
  const hebrew = (text.match(/[\u05d0-\u05ea]/g) || []).length
  const latin = (text.match(/[a-z]/gi) || []).length
  if (!hebrew && !latin) return undefined
  return hebrew >= latin ? 'rtl' : 'ltr'
}
