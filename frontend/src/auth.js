// ניהול הטוקן והזהות בצד הלקוח (localStorage + פענוח ה-JWT).

const TOKEN_KEY = 'recipe_hub_token'

export function saveToken(token) {
  localStorage.setItem(TOKEN_KEY, token)
}

export function getToken() {
  return localStorage.getItem(TOKEN_KEY)
}

export function clearToken() {
  localStorage.removeItem(TOKEN_KEY)
}

// פענוח ה-payload של ה-JWT (base64url) עם תמיכת UTF-8 מלאה (חשוב לשמות בעברית).
export function decodeToken(token) {
  try {
    const b64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
    // atob מחזיר בייטים גולמיים — צריך לפענח אותם כ-UTF-8, אחרת עברית הופכת לג'יבריש
    const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0))
    const json = new TextDecoder('utf-8').decode(bytes)
    return JSON.parse(json)
  } catch {
    return null
  }
}

// האם יש טוקן שמור שתוקפו כבר עבר
export function isSessionExpired() {
  const exp = decodeToken(getToken() || '')?.exp
  return !!exp && exp * 1000 < Date.now()
}

export function getCurrentUser() {
  const token = getToken()
  if (!token) return null
  const claims = decodeToken(token)
  if (!claims) return null
  // בדיקת תוקף
  if (isSessionExpired()) {
    clearToken()
    return null
  }
  const role = claims.role || 'ROLE_USER'
  return {
    username: claims.sub,
    role,
    isAdmin: role.toUpperCase().includes('ADMIN'),
  }
}
