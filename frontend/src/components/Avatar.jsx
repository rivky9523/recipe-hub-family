const COLORS = ['#6366f1', '#ec4899', '#f59e0b', '#10b981', '#ef4444', '#0ea5e9', '#8b5cf6', '#14b8a6']

function colorFor(name) {
  let h = 0
  for (const ch of name || '?') h = (h * 31 + ch.charCodeAt(0)) >>> 0
  return COLORS[h % COLORS.length]
}

function initials(name) {
  if (!name) return '?'
  const parts = name.trim().split(/[\s_.-]+/).filter(Boolean)
  const first = parts[0]?.[0] || '?'
  const second = parts[1]?.[0] || ''
  return (first + second).toUpperCase()
}

export default function Avatar({ name, size = 36 }) {
  return (
    <div
      className="avatar"
      style={{
        width: size,
        height: size,
        background: colorFor(name),
        fontSize: size * 0.42,
      }}
      title={name}
    >
      {initials(name)}
    </div>
  )
}
