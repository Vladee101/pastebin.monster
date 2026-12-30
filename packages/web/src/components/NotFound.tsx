import { useMessages } from '../i18n';
export default function NotFound() {
  const t = useMessages();
  return (
    <div className="page page-view">
      <div className="center-panel">
        <p className="not-found-message">{t.notFound}</p>
        <a className="btn btn-accent" href="/">
          {t.home}
        </a>
      </div>
    </div>
  );
}
