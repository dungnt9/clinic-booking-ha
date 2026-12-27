import { useLanguage } from '../hooks/useLanguage';
import './SiteFooter.css';

export function SiteFooter() {
  const { content } = useLanguage();

  return (
    <footer className="site-footer">
      <p>{content.footer.demo}</p>
      <a href="https://github.com/dungnt9/clinic-booking-ha">{content.footer.code}</a>
    </footer>
  );
}
