/* Card icon library: metadata + an inline SVG sprite, shared by every page. */

export const SERVICE_ICONS = [
  { id: 'headset', label: 'Support headset' },
  { id: 'key', label: 'Lock and key' },
  { id: 'pulse', label: 'System monitor' },
  { id: 'ticket', label: 'Service ticket' },
  { id: 'book', label: 'Knowledge book' },
  { id: 'mail', label: 'Mail and updates' },
  { id: 'cloud', label: 'Cloud workspace' },
  { id: 'chart', label: 'Analytics chart' },
  { id: 'shield', label: 'Security shield' },
  { id: 'layers', label: 'Service stack' }
];

export const SERVICE_THEMES = [
  { id: 'azure', label: 'Azure blue' },
  { id: 'amber', label: 'Warm amber' },
  { id: 'violet', label: 'Soft violet' },
  { id: 'emerald', label: 'Fresh emerald' },
  { id: 'rose', label: 'Rose quartz' }
];

const ICON_IDS = new Set(SERVICE_ICONS.map((icon) => icon.id));
const THEME_IDS = new Set(SERVICE_THEMES.map((theme) => theme.id));

/* Mirrors src/catalog.js so the icon preview updates while someone types a new name. */
const ICON_RULES = [
  ['headset', ['help desk', 'helpdesk', 'help', 'support', 'service desk', 'assistance']],
  ['key', ['password', 'passcode', 'access', 'identity', 'login', 'sign in', 'sso', 'mfa', 'credential']],
  ['pulse', ['network', 'status', 'system', 'monitor', 'uptime', 'vpn', 'wifi', 'wi-fi', 'infrastructure', 'connectivity']],
  ['ticket', ['ticket', 'incident', 'request', 'queue']],
  ['book', ['knowledge', 'wiki', 'docs', 'documentation', 'manual', 'guide', 'handbook']],
  ['mail', ['mail', 'email', 'outlook', 'inbox', 'collaboration', 'chat', 'teams', 'messaging']],
  ['cloud', ['cloud', 'drive', 'storage', 'backup', 'sharepoint', 'files', 'workspace']],
  ['chart', ['analytics', 'report', 'dashboard', 'finance', 'billing', 'insights', 'metrics', 'expense']],
  ['shield', ['security', 'antivirus', 'compliance', 'firewall', 'protect', 'privacy']]
];

export function inferIcon(displayName) {
  const haystack = String(displayName || '').toLowerCase();
  for (const [icon, keywords] of ICON_RULES) {
    if (keywords.some((keyword) => haystack.includes(keyword))) return icon;
  }
  return 'layers';
}

export function safeIcon(icon) {
  return ICON_IDS.has(icon) ? icon : 'layers';
}

export function safeTheme(theme) {
  return THEME_IDS.has(theme) ? theme : 'azure';
}

export function serviceIcon(icon, className = 'service-icon') {
  return `<svg class="${className}" viewBox="0 0 64 64" aria-hidden="true" focusable="false"><use href="#icon-${safeIcon(icon)}"></use></svg>`;
}

/**
 * Every illustration is drawn on a 64x64 grid and coloured through three inherited
 * CSS custom properties (--tone, --tone-soft, --tone-accent), so the same icon adapts
 * to the accent chosen for a card.
 */
export const ICON_SPRITE = `
<svg xmlns="http://www.w3.org/2000/svg" class="icon-sprite" aria-hidden="true" focusable="false">
  <symbol id="icon-headset" viewBox="0 0 64 64">
    <path d="M15 35v-6.5C15 19.4 22.6 11.5 32 11.5s17 7.9 17 17V35" fill="none" stroke="var(--tone, #2563eb)" stroke-width="4.4" stroke-linecap="round"/>
    <rect x="9" y="30" width="12" height="20" rx="6" fill="var(--tone, #2563eb)"/>
    <rect x="43" y="30" width="12" height="20" rx="6" fill="var(--tone, #2563eb)"/>
    <rect x="11.5" y="34" width="4" height="12" rx="2" fill="#ffffff" opacity=".32"/>
    <rect x="45.5" y="34" width="4" height="12" rx="2" fill="#ffffff" opacity=".32"/>
    <path d="M49 49c0 5.8-5.4 9.2-14 9.2h-3.5" fill="none" stroke="var(--tone, #2563eb)" stroke-width="4.2" stroke-linecap="round"/>
    <rect x="22" y="52.5" width="12" height="9" rx="4.5" fill="var(--tone-accent, #ff9b2f)"/>
    <path d="M52.5 5.5c.7 4 1.9 5.2 5.9 5.9-4 .7-5.2 1.9-5.9 5.9-.7-4-1.9-5.2-5.9-5.9 4-.7 5.2-1.9 5.9-5.9z" fill="var(--tone-accent, #ff9b2f)"/>
  </symbol>

  <symbol id="icon-key" viewBox="0 0 64 64">
    <path d="M21 29v-6.5C21 16.1 25.9 11 32 11s11 5.1 11 11.5V29" fill="none" stroke="var(--tone, #2563eb)" stroke-width="4.6" stroke-linecap="round"/>
    <rect x="12" y="27" width="40" height="30" rx="9.5" fill="var(--tone, #2563eb)"/>
    <circle cx="32" cy="39" r="4.6" fill="var(--tone-accent, #ff9b2f)"/>
    <rect x="29.8" y="41" width="4.4" height="8.5" rx="2.2" fill="var(--tone-accent, #ff9b2f)"/>
    <path d="M52 6c.7 4 1.9 5.2 5.9 5.9-4 .7-5.2 1.9-5.9 5.9-.7-4-1.9-5.2-5.9-5.9 4-.7 5.2-1.9 5.9-5.9z" fill="var(--tone-accent, #ff9b2f)"/>
    <circle cx="8" cy="17" r="2.6" fill="var(--tone, #2563eb)" opacity=".45"/>
  </symbol>

  <symbol id="icon-pulse" viewBox="0 0 64 64">
    <rect x="7" y="11" width="50" height="35" rx="8.5" fill="var(--tone-soft, #e9f1ff)" stroke="var(--tone, #2563eb)" stroke-width="3.8"/>
    <path d="M32 46v8M21 56h22" fill="none" stroke="var(--tone, #2563eb)" stroke-width="4.2" stroke-linecap="round"/>
    <path d="M14 30h8.2l3.8-9 6.2 17.5 4.7-11.2 2.8 2.7H50" fill="none" stroke="var(--tone-accent, #ff9b2f)" stroke-width="3.8" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="51" cy="13" r="8.5" fill="var(--tone-accent, #ff9b2f)" stroke="#ffffff" stroke-width="3"/>
    <path d="M47.5 13.2l2.4 2.4 4.2-4.6" fill="none" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
  </symbol>

  <symbol id="icon-ticket" viewBox="0 0 64 64">
    <path d="M13 17h38a5 5 0 0 1 5 5v5.2a4.8 4.8 0 0 0 0 9.6V42a5 5 0 0 1-5 5H13a5 5 0 0 1-5-5v-5.2a4.8 4.8 0 0 1 0-9.6V22a5 5 0 0 1 5-5z" fill="var(--tone-soft, #e9f1ff)" stroke="var(--tone, #2563eb)" stroke-width="3.8" stroke-linejoin="round"/>
    <path d="M18 27h13M18 35h9" fill="none" stroke="var(--tone, #2563eb)" stroke-width="3.4" stroke-linecap="round" opacity=".72"/>
    <path d="M37 24.5v2M37 31.5v2M37 38.5v2" fill="none" stroke="var(--tone, #2563eb)" stroke-width="3" stroke-linecap="round" opacity=".45"/>
    <circle cx="44.5" cy="33" r="5.4" fill="var(--tone-accent, #ff9b2f)"/>
    <path d="M44.5 29.5l1.05 2.15 2.35.33-1.7 1.65.4 2.34-2.1-1.1-2.1 1.1.4-2.34-1.7-1.65 2.35-.33z" fill="#ffffff"/>
  </symbol>

  <symbol id="icon-book" viewBox="0 0 64 64">
    <path d="M31 20.5c-5.5-4-12.5-5.5-20-4.5v30.5c7.5-1 14.5.5 20 4.5V20.5z" fill="var(--tone-soft, #e9f1ff)" stroke="var(--tone, #2563eb)" stroke-width="3.6" stroke-linejoin="round"/>
    <path d="M33 20.5c5.5-4 12.5-5.5 20-4.5v30.5c-7.5-1-14.5.5-20 4.5V20.5z" fill="#ffffff" stroke="var(--tone, #2563eb)" stroke-width="3.6" stroke-linejoin="round"/>
    <path d="M16 25.5c4-.4 7.4.1 10.2 1.5M16 32.5c4-.4 7.4.1 10.2 1.5M37.8 27c2.8-1.4 6.2-1.9 10.2-1.5M37.8 34c2.8-1.4 6.2-1.9 10.2-1.5" fill="none" stroke="var(--tone, #2563eb)" stroke-width="2.7" stroke-linecap="round" opacity=".55"/>
    <path d="M42 7h9v17.5l-4.5-3.4L42 24.5V7z" fill="var(--tone-accent, #ff9b2f)"/>
  </symbol>

  <symbol id="icon-mail" viewBox="0 0 64 64">
    <rect x="7" y="15" width="50" height="37" rx="9" fill="var(--tone-soft, #e9f1ff)" stroke="var(--tone, #2563eb)" stroke-width="3.8"/>
    <path d="M12 21.5l16.7 12.6a5.5 5.5 0 0 0 6.6 0L52 21.5" fill="none" stroke="var(--tone, #2563eb)" stroke-width="3.8" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="51" cy="15" r="9" fill="var(--tone-accent, #ff9b2f)" stroke="#ffffff" stroke-width="3"/>
    <circle cx="51" cy="15" r="2.6" fill="#ffffff"/>
  </symbol>

  <symbol id="icon-cloud" viewBox="0 0 64 64">
    <path d="M20 47.5h24a12 12 0 0 0 2.4-23.8 17 17 0 0 0-32.5-4.3A15 15 0 0 0 20 47.5z" fill="var(--tone-soft, #e9f1ff)" stroke="var(--tone, #2563eb)" stroke-width="3.8" stroke-linejoin="round"/>
    <circle cx="45.5" cy="46.5" r="10.5" fill="var(--tone-accent, #ff9b2f)" stroke="#ffffff" stroke-width="3"/>
    <path d="M41.5 48.5l4-4 4 4M45.5 44.5v8" fill="none" stroke="#ffffff" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>
  </symbol>

  <symbol id="icon-chart" viewBox="0 0 64 64">
    <rect x="8" y="10" width="48" height="44" rx="10" fill="#ffffff" stroke="var(--tone, #2563eb)" stroke-width="3.6"/>
    <rect x="16.5" y="35" width="6" height="11" rx="3" fill="var(--tone, #2563eb)" opacity=".38"/>
    <rect x="27" y="31" width="6" height="15" rx="3" fill="var(--tone, #2563eb)" opacity=".68"/>
    <rect x="37.5" y="27" width="6" height="19" rx="3" fill="var(--tone, #2563eb)"/>
    <path d="M16 27.5l9-7 6.5 5 11-9.5" fill="none" stroke="var(--tone-accent, #ff9b2f)" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M37 16h5.5v5.5" fill="none" stroke="var(--tone-accent, #ff9b2f)" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>
  </symbol>

  <symbol id="icon-shield" viewBox="0 0 64 64">
    <path d="M32 7l20 7.2v13.6c0 12.7-8.3 22-20 27.7-11.7-5.7-20-15-20-27.7V14.2L32 7z" fill="var(--tone-soft, #e9f1ff)" stroke="var(--tone, #2563eb)" stroke-width="3.8" stroke-linejoin="round"/>
    <path d="M22.5 30.5l6.5 6.5 12.5-13.5" fill="none" stroke="var(--tone-accent, #ff9b2f)" stroke-width="4.6" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M53 5.5c.6 3.5 1.7 4.6 5.2 5.2-3.5.6-4.6 1.7-5.2 5.2-.6-3.5-1.7-4.6-5.2-5.2 3.5-.6 4.6-1.7 5.2-5.2z" fill="var(--tone-accent, #ff9b2f)"/>
  </symbol>

  <symbol id="icon-layers" viewBox="0 0 64 64">
    <path d="M32 8l23 12-23 12L9 20 32 8z" fill="var(--tone-soft, #e9f1ff)" stroke="var(--tone, #2563eb)" stroke-width="3.8" stroke-linejoin="round"/>
    <path d="M32 15.5l12.5 6.5L32 28.5 19.5 22 32 15.5z" fill="var(--tone-accent, #ff9b2f)"/>
    <path d="M9 32l23 12 23-12" fill="none" stroke="var(--tone, #2563eb)" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" opacity=".72"/>
    <path d="M9 42l23 12 23-12" fill="none" stroke="var(--tone, #2563eb)" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" opacity=".38"/>
  </symbol>
</svg>`;

export function injectIconSprite() {
  if (document.querySelector('.icon-sprite')) return;
  const holder = document.createElement('div');
  holder.innerHTML = ICON_SPRITE.trim();
  const sprite = holder.firstElementChild;
  if (sprite) document.body.prepend(sprite);
}
