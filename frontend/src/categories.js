// רשימת הקטגוריות הקבועות של האתר (הערך נשמר באנגלית, התצוגה מתורגמת דרך cat.<ערך>).
// בנוסף אפשר להוסיף קטגוריה חדשה משלך — היא נשמרת כטקסט ומוצגת כמו שהיא.
export const BUILTIN_CATEGORIES = ['Bread', 'Cake', 'Cookies', 'Dessert', 'Chocolate', 'Salad', 'Stew', 'Other']

export const CATEGORY_COLORS = {
  Bread: '#d97706',
  Cake: '#ec4899',
  Cookies: '#a16207',
  Dessert: '#a855f7',
  Chocolate: '#78350f',
  Salad: '#22c55e',
  Stew: '#ef4444',
  Other: '#64748b',
}

export const categoryColor = (c) => CATEGORY_COLORS[c] || '#6366f1'

// הקטגוריות הקבועות + כל קטגוריה שמישהו הוסיף באחד המתכונים
export function allCategories(recipes) {
  const custom = new Set(
    recipes.map((r) => r.category?.trim()).filter((c) => c && !BUILTIN_CATEGORIES.includes(c))
  )
  const builtins = BUILTIN_CATEGORIES.filter((c) => c !== 'Other')
  return [...builtins, ...Array.from(custom).sort(), 'Other']
}

const CATEGORY_EMOJI = {
  Bread: '🍞', Cake: '🎂', Cookies: '🍪', Dessert: '🍮', Chocolate: '🍫', Salad: '🥗', Stew: '🍲', Other: '🍽️',
}
export const categoryEmoji = (c) => CATEGORY_EMOJI[c] || '🏷️'
