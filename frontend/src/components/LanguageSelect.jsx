import { LANGUAGES, useLang } from '../i18n.jsx'

// בחירת שפה שגלויה תמיד. compact = שמות קצרים (עב / EN) לשורה העליונה
export default function LanguageSelect({ compact = false }) {
  const { lang, setLang, t } = useLang()
  return (
    <div className="lang-toggle" role="group" aria-label={t('nav.language')}>
      {LANGUAGES.map((l) => (
        <button
          key={l.code}
          type="button"
          lang={l.code}
          className={lang === l.code ? 'active' : ''}
          aria-pressed={lang === l.code}
          aria-label={l.label}
          title={l.label}
          onClick={() => setLang(l.code)}
        >
          {compact ? l.short : l.label}
        </button>
      ))}
    </div>
  )
}
