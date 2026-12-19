// אותם כללים כמו בשרת (RecipeService.validateContent) — כאן כדי להראות הודעה ברורה מיד.
const LINK = /(https?:\/\/|www\.)/i
const len = (s) => (s || '').trim().length

/** מחזיר מפתח תרגום של השגיאה הראשונה, או null אם המתכון תקין. */
export function recipeProblem(r) {
  if (len(r.title) < 2) return 'invalid.title'
  if (len(r.ingredients) < 3) return 'invalid.ingredients'
  if (len(r.instructions) < 10) return 'invalid.instructions'
  if ([r.title, r.description, r.ingredients, r.instructions, r.source, r.category].some((s) => s && LINK.test(s))) {
    return 'invalid.links'
  }
  return null
}

/** מתרגם שגיאת שרת (400) להודעה למשתמש. */
export function serverProblem(err) {
  const msg = err?.response?.data?.message || ''
  if (/link/i.test(msg)) return 'invalid.links'
  if (/ingredient/i.test(msg)) return 'invalid.ingredients'
  if (/instruction/i.test(msg)) return 'invalid.instructions'
  if (/title/i.test(msg)) return 'invalid.title'
  return null
}

export const isPending = (r) => r.status === 'PENDING'
export const isRejected = (r) => r.status === 'REJECTED'
