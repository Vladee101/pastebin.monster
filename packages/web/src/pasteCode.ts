export function parsePasteCode(input: string, currentHost: string) {
  const text = input.trim();
  let code = text;
  if (text.includes('/')) {
    try {
      const url = new URL(/^https?:\/\//i.test(text) ? text : 'https://' + text);
      const hosts = [currentHost, 'pastebin.monster', 'www.pastebin.monster', 'pastebin-monster.vercel.app'];
      if (!hosts.includes(url.host) || url.username || url.password) return null;
      const path = url.pathname.match(/^\/(?:raw\/)?([^/]+)\/?$/);
      if (!path) return null;
      code = decodeURIComponent(path[1]);
    } catch {
      return null;
    }
  }
  const match = code.normalize('NFC').toLowerCase().match(/^([a-zа-яё]{1,30})-([a-zа-яё]{1,30})-(\d{3})$/);
  return match ? match.slice(1) : null;
}
