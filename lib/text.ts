// Text helpers with no browser parts, so pages can use them at build time.

/** Stage text without bold markers or glossary markup, spaces collapsed. */
export function plainText(s: string): string {
  return s
    .replace(/\[\[([^|\]]+)\|[^\]]+\]\]/g, '$1')
    .replace(/\*\*/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/** FNV-1a, 32 bits, as 8 hex characters: enough to notice a change. */
export function hashText(s: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(16).padStart(8, '0');
}
