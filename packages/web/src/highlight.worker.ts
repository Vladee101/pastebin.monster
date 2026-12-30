import hljs from 'highlight.js/lib/core';
import javascript from 'highlight.js/lib/languages/javascript';
import typescript from 'highlight.js/lib/languages/typescript';
import python from 'highlight.js/lib/languages/python';
import sql from 'highlight.js/lib/languages/sql';
import json from 'highlight.js/lib/languages/json';
import xml from 'highlight.js/lib/languages/xml';
import css from 'highlight.js/lib/languages/css';
import bash from 'highlight.js/lib/languages/bash';
import powershell from 'highlight.js/lib/languages/powershell';
import java from 'highlight.js/lib/languages/java';
import c from 'highlight.js/lib/languages/c';
import cpp from 'highlight.js/lib/languages/cpp';
import csharp from 'highlight.js/lib/languages/csharp';
import go from 'highlight.js/lib/languages/go';
import rust from 'highlight.js/lib/languages/rust';
import php from 'highlight.js/lib/languages/php';
import ruby from 'highlight.js/lib/languages/ruby';
import yaml from 'highlight.js/lib/languages/yaml';
import markdown from 'highlight.js/lib/languages/markdown';
import kotlin from 'highlight.js/lib/languages/kotlin';
import swift from 'highlight.js/lib/languages/swift';
import { syntaxes, type Syntax } from '../../server/src/lib/syntax';

const grammars: Record<keyof typeof syntaxes, typeof javascript> = {
  javascript, typescript, python, sql, json, xml, css, bash, powershell, java, c, cpp, csharp, go, rust, php, ruby, yaml, markdown, kotlin, swift,
};
for (const [name, grammar] of Object.entries(grammars)) hljs.registerLanguage(name, grammar);

function detect(content: string) {
  const sample = content.trimStart().slice(0, 6000);
  if (sample.startsWith('{') || sample.startsWith('[')) {
    try {
      JSON.parse(content);
      return 'json';
    } catch { /* Other languages can start with a brace. */ }
  }
  if (/^(?:interface\s+\w+|type\s+\w+\s*=)|\b(?:const|let|var)\s+\w+\s*:\s*\w+/m.test(sample)) return 'typescript';
  if (/\bconsole\.(log|warn|error)\(|^(?:export\s+)?(?:const|let|var)\s+[$\w]+\s*=/m.test(sample)
    && !/^(?:fn |func |using |#include|package |public |class )/m.test(sample)) return 'javascript';
  if (/^#!.*\b(bash|sh)\b/.test(sample)) return 'bash';
  if (/^#!.*\bpython\d*\b/.test(sample)) return 'python';
  if (/^\s*(SELECT\b.*\bFROM|INSERT INTO|CREATE TABLE|UPDATE\b.*\bSET|DELETE FROM)/im.test(sample)) return 'sql';
  if (!/[{}()[\];:=<>#$]/.test(sample)) return 'plain';
  const result = hljs.highlightAuto(sample);
  return result.relevance >= 2 && result.language ? result.language : 'plain';
}

self.onmessage = ({ data }: MessageEvent<{ content: string; syntax: Syntax }>) => {
  const { content, syntax } = data;
  const language = syntax === 'auto' ? detect(content) : syntax;
  const html = language === 'plain' ? null : hljs.highlight(content, { language }).value;
  self.postMessage({ language, html });
};
