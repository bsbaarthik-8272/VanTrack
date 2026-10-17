export const profileMenuGlyphs = {
  add: '＋',
  arrowLeft: '‹',
  arrowUpRight: '↗',
  category: '🗂️',
  chevronLeft: '‹',
  chevronRight: '›',
  close: '×',
  help: '❓',
  info: 'ℹ️',
  lock: '🔒',
  mail: '📧',
  notifications: '🔔',
  person: '👤',
  receipt: '🧾',
  search: '⌕',
  settings: '⚙️',
  sms: '💬',
  tune: '⚙️',
} as const;

export type ProfileMenuGlyphName = keyof typeof profileMenuGlyphs;
