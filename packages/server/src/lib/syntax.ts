// Shared with the web client. File extensions never come from paste content.
export const syntaxes = {
  javascript: { label: 'JavaScript', extension: 'js' },
  typescript: { label: 'TypeScript', extension: 'ts' },
  python: { label: 'Python', extension: 'py' },
  sql: { label: 'SQL', extension: 'sql' },
  json: { label: 'JSON', extension: 'json' },
  xml: { label: 'HTML', extension: 'html' },
  css: { label: 'CSS', extension: 'css' },
  bash: { label: 'Bash', extension: 'sh' },
  powershell: { label: 'PowerShell', extension: 'ps1' },
  java: { label: 'Java', extension: 'java' },
  c: { label: 'C', extension: 'c' },
  cpp: { label: 'C++', extension: 'cpp' },
  csharp: { label: 'C#', extension: 'cs' },
  go: { label: 'Go', extension: 'go' },
  rust: { label: 'Rust', extension: 'rs' },
  php: { label: 'PHP', extension: 'php' },
  ruby: { label: 'Ruby', extension: 'rb' },
  yaml: { label: 'YAML', extension: 'yaml' },
  markdown: { label: 'Markdown', extension: 'md' },
  kotlin: { label: 'Kotlin', extension: 'kt' },
  swift: { label: 'Swift', extension: 'swift' },
} as const;

export type Syntax = keyof typeof syntaxes | 'auto' | 'plain';

export function isSyntax(value: unknown): value is Syntax {
  return value === 'auto' || value === 'plain' ||
    (typeof value === 'string' && Object.hasOwn(syntaxes, value));
}
