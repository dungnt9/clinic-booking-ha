import { type Language, useLanguage } from '../hooks/useLanguage';
import './SiteHeader.css';

const LANGUAGES: { id: Language; label: string; short: string }[] = [
  { id: 'vi', label: 'Tiếng Việt', short: 'VI' },
  { id: 'en', label: 'English', short: 'EN' },
];

export function SiteHeader() {
  const { language, content, setLanguage } = useLanguage();

  return (
    <header className="site-header">
      <a className="site-header__brand" href="/">
        <img src="/favicon.svg" alt="" width="36" height="36" />
        {content.name}
      </a>
      <nav className="site-header__nav" aria-label={content.nav.label}>
        <a href="#book">{content.nav.book}</a>
        <a href="#prepare">{content.nav.prepare}</a>
        <a href="#resilience">{content.nav.resilience}</a>
      </nav>
      <div className="site-header__languages" role="group" aria-label={content.language}>
        {LANGUAGES.map(({ id, label, short }) => (
          <button key={id} type="button" lang={id} title={label} aria-pressed={id === language} onClick={() => setLanguage(id)}>
            <span aria-hidden="true">{short}</span>
            <span className="visually-hidden">{label}</span>
          </button>
        ))}
      </div>
    </header>
  );
}
