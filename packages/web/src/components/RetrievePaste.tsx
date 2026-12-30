import { useMessages } from '../i18n';
import { useState, type KeyboardEvent } from 'react';

function cleanWord(value: string) {
  return value.normalize('NFC').toLowerCase().replace(/[^a-zа-яё]/g, '');
}

export default function RetrievePaste() {
  const t = useMessages();
  const [adjective, setAdjective] = useState('');
  const [noun, setNoun] = useState('');
  const [number, setNumber] = useState('');
  const [error, setError] = useState(false);

  function handleSubmit() {
    if (!adjective || !noun || !number) {
      setError(true);
      return;
    }
    setError(false);
    const paddedNumber = number.padStart(3, '0');
    window.location.href = `/${adjective}-${noun}-${paddedNumber}`;
  }

  function handleKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter') {
      handleSubmit();
    }
  }

  return (
    <div className="page page-retrieve">
      <div className="retrieve-panel">
        <span className="hint">{t.codeHint}</span>
        <div className="retrieve-inputs">
          <input
            type="text"
            className="retrieve-input"
            placeholder={t.first}
            maxLength={30}
            value={adjective}
            onChange={(e) => setAdjective(cleanWord(e.target.value))}
            onKeyDown={handleKeyDown}
            autoCapitalize="none"
            autoCorrect="off"
            autoComplete="off"
            autoFocus
          />
          <span className="retrieve-sep">—</span>
          <input
            type="text"
            className="retrieve-input"
            placeholder={t.second}
            maxLength={30}
            value={noun}
            onChange={(e) => setNoun(cleanWord(e.target.value))}
            onKeyDown={handleKeyDown}
            autoCapitalize="none"
            autoCorrect="off"
            autoComplete="off"
          />
          <span className="retrieve-sep">—</span>
          <input
            type="text"
            className="retrieve-input retrieve-input-number"
            placeholder="000"
            maxLength={3}
            value={number}
            onChange={(e) => setNumber(e.target.value.replace(/[^0-9]/g, '').slice(0, 3))}
            onKeyDown={handleKeyDown}
          />
        </div>
        <button type="button" className="btn btn-accent retrieve-submit" onClick={handleSubmit}>
          {t.get}
        </button>
        {error && <p className="error-message">{t.missing}</p>}
      </div>
    </div>
  );
}
