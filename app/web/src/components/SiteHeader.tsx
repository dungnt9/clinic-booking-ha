import './SiteHeader.css';

export function SiteHeader() {
  return (
    <header className="site-header">
      <a className="site-header__brand" href="/">
        <img src="/favicon.svg" alt="" width="32" height="32" />
        ClinicUp
      </a>
      <p className="site-header__hours">Mon to Sat, 08:00 to 17:30</p>
    </header>
  );
}
