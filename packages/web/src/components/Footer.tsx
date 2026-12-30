import { useMessages } from '../i18n';
export default function Footer() {
  const t = useMessages();
  return (
    <footer className="app-footer">
      <a href="https://softwarean.com" target="_blank" rel="noopener noreferrer">
        {t.credit}
      </a>
    </footer>
  );
}
