import axios from 'axios'
import { getToken, clearToken } from './auth'

// baseURL ריק: בפיתוח Vite מ-proxy ל-8081, ב-docker-compose nginx מ-proxy.
// בענן (אתר סטטי) VITE_API_URL מכיל את כתובת ה-security-service.
export const API_URL = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '')
const api = axios.create({ baseURL: API_URL })

// בענן החינמי השרתים "נרדמים". מעירים את שניהם במקביל כבר כשהעמוד נפתח,
// כדי לא לחכות קודם לשירות ההתחברות ורק אחריו לשירות הנתונים.
const DATA_URL = import.meta.env.VITE_DATA_URL || ''
export function wakeUpServer() {
  for (const base of [API_URL, DATA_URL]) {
    if (base) fetch(`${base}/actuator/health`, { mode: 'no-cors' }).catch(() => {})
  }
}

// מצרף את ה-JWT לכל בקשה.
api.interceptors.request.use((config) => {
  const token = getToken()
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// טוקן שפג/לא תקין → מנקים ומחזירים למסך התחברות.
api.interceptors.response.use(
  (res) => res,
  (err) => {
    // 401 בלי טוקן הוא סיסמה שגויה במסך הכניסה, לא חיבור שפג
    const sent = err.config?.headers?.Authorization
    if (err.response?.status === 401 && sent) {
      // כמה בקשות יכולות להיכשל יחד: מודיעים פעם אחת, ולא נוגעים בחיבור חדש
      if (sent === `Bearer ${getToken()}`) {
        clearToken()
        window.dispatchEvent(new Event('auth-expired'))
      }
      return new Promise(() => {}) // המסך כבר הוחלף, אין צורך בהודעת שגיאה נוספת
    }
    return Promise.reject(err)
  }
)

export function login(username, password) {
  return api.post('/auth/login', { username, password }).then((r) => r.data)
}

export function register(username, password) {
  return api.post('/auth/register', { username, password }).then((r) => r.data)
}

export const recipesApi = {
  list: () => api.get('/api/recipes').then((r) => r.data),
  create: (recipe) => api.post('/api/recipes', recipe).then((r) => r.data),
  update: (id, recipe) => api.put(`/api/recipes/${id}`, recipe).then((r) => r.data),
  remove: (id) => api.delete(`/api/recipes/${id}`).then((r) => r.data),
  favorite: (id) => api.post(`/api/recipes/${id}/favorite`).then((r) => r.data),
  unfavorite: (id) => api.delete(`/api/recipes/${id}/favorite`).then((r) => r.data),
  uploadImage: (id, blob) =>
    api.put(`/api/recipes/${id}/image`, blob, { headers: { 'Content-Type': blob.type || 'image/jpeg' } }).then((r) => r.data),
  removeImage: (id) => api.delete(`/api/recipes/${id}/image`).then((r) => r.data),
  approve: (id) => api.put(`/api/recipes/${id}/approve`).then((r) => r.data),
  reject: (id) => api.put(`/api/recipes/${id}/reject`).then((r) => r.data),
  rate: (id, stars) => api.post(`/api/recipes/${id}/rating`, { stars }).then((r) => r.data),
}

export const commentsApi = {
  list: () => api.get('/api/recipes/comments').then((r) => r.data),
  add: (recipeId, text) => api.post(`/api/recipes/${recipeId}/comments`, { text }).then((r) => r.data),
  approve: (id) => api.put(`/api/recipes/comments/${id}/approve`).then((r) => r.data),
  remove: (id) => api.delete(`/api/recipes/comments/${id}`).then((r) => r.data),
}

// ניהול משתמשים — מנהל בלבד
export const usersApi = {
  list: () => api.get('/api/users').then((r) => r.data),
  block: (id) => api.put(`/api/users/${id}/block`).then((r) => r.data),
  unblock: (id) => api.put(`/api/users/${id}/unblock`).then((r) => r.data),
  remove: (id) => api.delete(`/api/users/${id}`).then((r) => r.data),
}

export default api
