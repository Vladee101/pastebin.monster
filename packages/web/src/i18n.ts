import { createContext, useContext } from 'react';

export type Language = 'en' | 'ru';
export const LanguageContext = createContext<Language>('en');

export function initialLanguage(): Language {
  try {
    const saved = localStorage.getItem('language');
    if (saved === 'ru' || saved === 'en') return saved;
  } catch { /* Storage may be disabled. */ }
  return /^ru(-|$)/i.test(navigator.language) ? 'ru' : 'en';
}

const en = {
  syntax: 'Syntax highlighting',
  auto: 'Auto-detect',
  autoShort: 'Auto',
  plain: 'Plain text',
  copyRaw: 'Copy raw link',
  lines: (n: number) => n + (n === 1 ? ' line' : ' lines'),
  codeHint: 'Enter the code or paste a code, link or Raw link into the first field',
  invalidLink: 'Check the link and paste a Pastebin Monster or Raw link.',
  kb: 'KB',
  mb: 'MB',
  sizeError: (size: string) => `That image is ${size}. The limit is 5 MB.`,
  deleted: "Paste deleted",
  get: "Get Paste",
  openInTab: 'Open in new tab',
  create: "Create Paste",
  first: "adjective",
  second: "noun",
  missing: "Please fill in all three fields",
  notFound: "Page not found",
  home: "Back to home",
  credit: "Built by Softwarean™",
  png: "Only PNG images are supported",
  invalid: "That PNG couldn't be read",
  large: "That image is over the 5 MB limit",
  failed: "Could not create paste. Try again.",
  copied: "Copied!",
  copyLink: "Copy link",
  copySlug: "Copy slug",
  another: "Create another",
  ttl: "Link expires 5 minutes after last view",
  preview: "Pasted screenshot",
  remove: "Remove image",
  placeholder: "Paste text, code, or a PNG screenshot",
  attach: "attach a PNG",
  creating: "Creating...",
  submit: "Create paste",
  expired: "This paste has expired or doesn't exist",
  newPaste: "Create a new paste",
  expiry: "Expires in ~5 minutes",
  shared: "Shared screenshot",
  imageError: "This image couldn't be loaded",
  loading: "Loading image...",
  copyImage: "Copy image",
  copyText: "Copy content",
  download: "Download",
  deleting: "Deleting...",
  delete: "Delete paste",
};

const ru: typeof en = {
  syntax: 'Подсветка синтаксиса',
  auto: 'Автоопределение',
  autoShort: 'Авто',
  plain: 'Обычный текст',
  copyRaw: 'Копировать Raw-ссылку',
  lines: (n: number) => {
    const form = new Intl.PluralRules('ru').select(n);
    return n + (form === 'one' ? ' строка' : form === 'few' ? ' строки' : ' строк');
  },
  codeHint: 'В первое поле можно вставить код, ссылку на запись или Raw-ссылку',
  invalidLink: 'Проверьте ссылку на запись Pastebin Monster.',
  kb: 'КБ',
  mb: 'МБ',
  sizeError: (size: string) => `Размер изображения — ${size}. Максимум — 5 МБ.`,
  deleted: 'Запись удалена',
  get: 'Открыть',
  openInTab: 'Открыть в новой вкладке',
  create: 'Создать',
  first: '1-е слово',
  second: '2-е слово',
  missing: 'Заполните все три поля',
  notFound: 'Страница не найдена',
  home: 'На главную',
  credit: 'Разработка — Softwarean™',
  png: 'Поддерживаются только изображения PNG',
  invalid: 'Не удалось прочитать PNG',
  large: 'Размер изображения превышает 5 МБ',
  failed: 'Не удалось создать запись. Попробуйте ещё раз.',
  copied: 'Скопировано!',
  copyLink: 'Копировать ссылку',
  copySlug: 'Копировать код',
  another: 'Создать ещё',
  ttl: 'Ссылка действует 5 минут после последнего просмотра',
  preview: 'Вставленный скриншот',
  remove: 'Убрать изображение',
  placeholder: 'Вставьте текст, код или скриншот в формате PNG',
  attach: 'прикрепить PNG',
  creating: 'Создаём…',
  submit: 'Создать запись',
  expired: 'Запись не найдена или срок её действия истёк',
  newPaste: 'Создать запись',
  expiry: 'До удаления около 5 минут',
  shared: 'Скриншот',
  imageError: 'Не удалось загрузить изображение',
  loading: 'Загружаем изображение…',
  copyImage: 'Копировать изображение',
  copyText: 'Копировать текст',
  download: 'Скачать',
  deleting: 'Удаляем…',
  delete: 'Удалить запись',
};

export function useMessages() {
  return useContext(LanguageContext) === 'ru' ? ru : en;
}
