import { API_URL } from './api'

/** כתובת התמונה של מתכון: תמונה שהועלתה (אם יש), אחרת קישור שהודבק, אחרת ריק. */
export function imageSrc(recipe) {
  if (recipe?.imageVersion && recipe.id) {
    return `${API_URL}/api/recipes/${recipe.id}/image?v=${recipe.imageVersion}`
  }
  return recipe?.imageUrl || ''
}

/**
 * מקטין תמונה בדפדפן לפני ההעלאה (עד 1400 פיקסלים, JPEG) —
 * תמונה של 5MB מהטלפון הופכת לבערך 200KB, כך שההעלאה מהירה והמקום בענן נשמר.
 */
export async function shrinkImage(file, maxSide = 1400, quality = 0.82) {
  if (!file.type.startsWith('image/')) throw new Error('not-image')
  const url = URL.createObjectURL(file)
  try {
    const img = await new Promise((resolve, reject) => {
      const i = new Image()
      i.onload = () => resolve(i)
      i.onerror = () => reject(new Error('unreadable'))
      i.src = url
    })
    const scale = Math.min(1, maxSide / Math.max(img.width, img.height))
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(img.width * scale)
    canvas.height = Math.round(img.height * scale)
    const ctx = canvas.getContext('2d')
    ctx.fillStyle = '#fff' // רקע לבן לתמונות PNG שקופות
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
    return await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', quality))
  } finally {
    URL.revokeObjectURL(url)
  }
}
