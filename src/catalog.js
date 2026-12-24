/* Shared catalog metadata and demo data for Mummi Service Portal. */

export const ICONS = ['headset', 'key', 'pulse', 'ticket', 'book', 'mail', 'cloud', 'chart', 'shield', 'layers'];

export const THEMES = ['azure', 'amber', 'violet', 'emerald', 'rose'];

export const LIMITS = {
  displayName: 48,
  address: 500
};

export const DEMO_SERVICES = [
  {
    id: 'svc-help-desk',
    displayName: 'IT Help Desk',
    address: '/services/it-help-desk',
    icon: 'headset',
    theme: 'azure'
  },
  {
    id: 'svc-password-access',
    displayName: 'Password & Access',
    address: '/services/password-access',
    icon: 'key',
    theme: 'amber'
  },
  {
    id: 'svc-network-systems',
    displayName: 'Network & Systems',
    address: '/services/network-status',
    icon: 'pulse',
    theme: 'emerald'
  }
];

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

/** Pick a fitting icon from the display name. Falls back to the generic stack icon. */
export function inferIcon(displayName) {
  const haystack = String(displayName || '').toLowerCase();
  for (const [icon, keywords] of ICON_RULES) {
    if (keywords.some((keyword) => haystack.includes(keyword))) return icon;
  }
  return 'layers';
}
