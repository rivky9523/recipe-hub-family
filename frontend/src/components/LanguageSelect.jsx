import { LANGUAGES, useLang } from '../i18n.jsx'

export default function LanguageSelect() {
  const { lang, setLang, t } = useLang()
  return (
    <select
      className="lang-select"
      value={lang}
      onChange={(e) => setLang(e.target.value)}
      aria-label={t('nav.language')}
      title={t('nav.language')}
    >
      {LANGUAGES.map((l) => (
        <option key={l.code} value={l.code}>
          {l.flag} {l.label}
        </option>
      ))}
    </select>
  )
}
