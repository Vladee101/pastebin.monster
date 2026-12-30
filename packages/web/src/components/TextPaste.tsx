import { useEffect, useMemo, useState } from 'react';
import { syntaxes, type Syntax } from '../../../server/src/lib/syntax';
import { useMessages } from '../i18n';
import SyntaxSelect from './SyntaxSelect';

interface Props {
  content: string;
  slug: string;
  initial: Syntax;
}

interface Highlight {
  syntax: Syntax;
  language: Exclude<Syntax, 'auto'>;
  html: string | null;
}

export default function TextPaste({ content, slug, initial }: Props) {
  const t = useMessages();
  const [syntax, setSyntax] = useState<Syntax>(initial);
  const [result, setResult] = useState<Highlight | null>(null);
  const [copied, setCopied] = useState(false);
  const raw = '/raw/' + slug;
  const lines = useMemo(() => {
    const count = content.split(/\r\n|\r|\n/).length;
    return { count, numbers: Array.from({ length: count }, (_, i) => i + 1).join('\n') };
  }, [content]);

  useEffect(() => {
    if (syntax === 'plain') return;
    const worker = new Worker(new URL('../highlight.worker.ts', import.meta.url), { type: 'module' });
    function stop() {
      clearTimeout(timer);
      worker.terminate();
    }
    function fallback() {
      setResult({ syntax, language: 'plain', html: null });
      stop();
    }
    const timer = window.setTimeout(fallback, 5000);
    worker.onerror = fallback;
    worker.onmessage = ({ data }) => {
      setResult({ ...data, syntax });
      stop();
    };
    worker.postMessage({ syntax, content });
    return stop;
  }, [syntax, content]);

  const current = result?.syntax === syntax ? result : null;
  const language = syntax === 'auto' ? current?.language : syntax;
  const extension = language && language !== 'plain' ? syntaxes[language].extension : 'txt';

  function download() {
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([content], { type: 'text/plain;charset=utf-8' }));
    link.download = slug + '.' + extension;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  }

  async function copyRaw() {
    const url = window.location.origin + raw;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      window.prompt(t.copyRaw, url);
    }
  }

  return (
    <>
      <div className="code-toolbar">
        <SyntaxSelect value={syntax} onChange={setSyntax} detected={current?.language} />
        <span>{t.lines(lines.count)}</span>
      </div>
      <pre className="paste-content" tabIndex={0}>
        <span className="line-numbers" aria-hidden="true">{lines.numbers}</span>
        {/* Only Highlight.js output is HTML. Plain and pending text is escaped by React. */}
        {current?.html ? <code dangerouslySetInnerHTML={{ __html: current.html }} /> : <code>{content}</code>}
      </pre>
      <div className="source-actions">
        <a href={raw} target="_blank" rel="noopener noreferrer">Raw ↗</a>
        <button type="button" className="link-button" onClick={copyRaw}>{copied ? t.copied : t.copyRaw}</button>
        <button type="button" className="link-button" onClick={download} disabled={!language}>
          {t.download}{language && ' .' + extension}
        </button>
      </div>
    </>
  );
}
