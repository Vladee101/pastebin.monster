import { useEffect } from 'react';
import { initialLanguage, LanguageContext, useMessages } from './i18n';
import { useState } from 'react';
import CreatePaste from './components/CreatePaste';
import RetrievePaste from './components/RetrievePaste';
import ViewPaste from './components/ViewPaste';
import NotFound from './components/NotFound';
import TabBar, { type Tab } from './components/TabBar';
import Footer from './components/Footer';

function wasJustDeleted(): boolean {
  const deleted = new URLSearchParams(window.location.search).has('deleted');
  if (deleted) {
    window.history.replaceState(null, '', '/');
  }
  return deleted;
}

function Home() {
  const t = useMessages();
  const [activeTab, setActiveTab] = useState<Tab>('retrieve');
  const [showDeletedNotice, setShowDeletedNotice] = useState(wasJustDeleted);

  return (
    <>
      <div className="home-header">
        {showDeletedNotice && (
          <p className="notice" onAnimationEnd={() => setShowDeletedNotice(false)}>
            {t.deleted}
          </p>
        )}
        <TabBar activeTab={activeTab} onTabChange={setActiveTab} />
      </div>
      {activeTab === 'retrieve' ? <RetrievePaste /> : <CreatePaste />}
    </>
  );
}

function parseSlug(path: string) {
  try {
    return decodeURIComponent(path).normalize('NFC').toLowerCase()
      .match(/^\/([a-zа-яё]+-[a-zа-яё]+-\d{3})$/)?.[1];
  } catch {
    return undefined;
  }
}

function App() {
  const [language, setLanguage] = useState(initialLanguage);
  useEffect(() => {
    document.documentElement.lang = language;
    try {
      localStorage.setItem('language', language);
    } catch { /* The selection still works for this page. */ }
  }, [language]);

  const path = window.location.pathname;

  let content;
  if (path === '/') {
    content = <Home />;
  } else {
    const slug = parseSlug(path);
    content = slug ? <ViewPaste slug={slug} /> : <NotFound />;
  }

  return (
    <LanguageContext.Provider value={language}>
      <div className="languages" role="group" aria-label={language === 'ru' ? 'Язык' : 'Language'}>
        {(['en', 'ru'] as const).map(code => (
          <button key={code} type="button" lang={code} aria-pressed={language === code}
            aria-label={code === 'ru' ? 'Русский' : 'English'} onClick={() => setLanguage(code)}>
            {code.toUpperCase()}
          </button>
        ))}
      </div>
      {content}
      <Footer />
    </LanguageContext.Provider>
  );
}

export default App;
