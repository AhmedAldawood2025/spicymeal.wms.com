// Colours from the website's tokens (spicymeal-wms/public/css/tokens.css), so the app looks like the same system.
export const color = {
  bg: '#f7f3ed', // warm ivory page
  panel: '#ffffff',
  sunk: '#f4efe8',
  line: '#ebe4d9',
  line2: '#dcd4c7',
  ink: '#14110f',
  ink2: '#3f3a35',
  ink3: '#6b635a',
  ink4: '#8f877c',
  accent: '#c8102e', // crimson: the main action
  accentPress: '#a50f25',
  accentSoft: '#fff1f3',
  onAccent: '#ffffff',
  gold: '#aa8236',
  goldInk: '#7d5d22',
  goldSoft: '#f9f0d9',
  onyx: '#171311',
  onOnyx: '#f6efe2',
  ok: '#1a7f37',
  okSoft: '#e8f5eb',
  bad: '#c4122b',
  badSoft: '#fff1f3',
  info: '#0b5cad',
  infoSoft: '#eaf2fb',
  warn: '#8a4f00',
  warnSoft: '#fff7e8',
} as const;

export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;
export const radius = { sm: 8, md: 12, lg: 16 } as const;
export const text = { xs: 12, sm: 14, md: 16, lg: 18, xl: 22, xxl: 28 } as const;
// Smallest tap target for gloved or moving hands in a van or a store room.
export const TAP = 48;
