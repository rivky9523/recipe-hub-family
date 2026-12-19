export default function Toast({ message, type }) {
  const icon = { success: '✓', error: '✕', info: 'ℹ' }[type] || 'ℹ'
  return (
    <div className={`toast toast-${type}`} role="status" aria-live="polite">
      <span className="toast-icon" aria-hidden="true">{icon}</span>
      <span>{message}</span>
    </div>
  )
}
