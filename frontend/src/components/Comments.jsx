import { useState } from 'react'
import Avatar from './Avatar'
import { useLang } from '../i18n.jsx'
import { textDir } from '../textDir'

const MAX_LENGTH = 1000 // כמו ב-CommentRequest בשרת

/** רשימת תגובות. titleOf + onOpen: מציגים גם לאיזה מתכון התגובה שייכת (בפיד). */
export function CommentList({ comments, user, titleOf, onOpen, onApprove, onDelete }) {
  const { t, lang } = useLang()
  return (
    <ul className="comments">
      {comments.map((c) => (
        <li key={c.id} className="comment">
          <Avatar name={c.username} size={36} />
          <div className="comment-body">
            <div className="comment-head">
              <strong>{c.username}</strong>
              <time dateTime={c.createdAt}>
                {new Date(c.createdAt).toLocaleString(lang, { dateStyle: 'medium', timeStyle: 'short' })}
              </time>
              {!c.approved && <span className="comment-pending">⏳ {t('status.pending')}</span>}
            </div>
            {titleOf && (
              <button className="btn-link comment-recipe" onClick={() => onOpen(c.recipeId)}>
                🍽️ {titleOf(c.recipeId)}
              </button>
            )}
            <p dir={textDir(c.text)}>{c.text}</p>
            <div className="comment-actions">
              {user.isAdmin && !c.approved && (
                <button className="btn-approve" onClick={() => onApprove(c)}>✅ {t('status.approve')}</button>
              )}
              {(user.isAdmin || c.username === user.username) && (
                <button className="btn-mini danger" onClick={() => onDelete(c)}>{t('card.delete')}</button>
              )}
            </div>
          </div>
        </li>
      ))}
    </ul>
  )
}

/** התגובות של מתכון אחד, עם תיבה לכתיבת תגובה חדשה. onAdd מחזיר true אם התגובה נשמרה. */
export default function RecipeComments({ comments, user, onAdd, onApprove, onDelete }) {
  const { t } = useLang()
  const [text, setText] = useState('')
  const [sending, setSending] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    setSending(true)
    if (await onAdd(text.trim())) setText('')
    setSending(false)
  }

  return (
    <section className="recipe-comments">
      <h3>💬 {t('comments.title', { n: comments.length })}</h3>
      <form className="comment-form" onSubmit={submit}>
        <textarea
          rows={2}
          maxLength={MAX_LENGTH}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={t('comments.placeholder')}
          aria-label={t('comments.placeholder')}
        />
        <button className="btn-primary" disabled={sending || !text.trim()}>
          {sending ? t('action.pleaseWait') : t('comments.send')}
        </button>
      </form>
      {!user.isAdmin && <p className="form-note">{t('comments.approvalNote')}</p>}
      <CommentList comments={comments} user={user} onApprove={onApprove} onDelete={onDelete} />
    </section>
  )
}
