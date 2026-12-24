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
  { id: 'layers', label: 'Service stack' },
  { id: 'bot', label: 'AI assistant bot' },
  { id: 'spark', label: 'Generative AI spark' },
  { id: 'brain', label: 'Neural network' },
  { id: 'chip', label: 'Processor chip' },
  { id: 'terminal', label: 'Command terminal' },
  { id: 'code', label: 'Source code' },
  { id: 'git', label: 'Git repository' },
  { id: 'pull-request', label: 'Pull request' },
  { id: 'api', label: 'API integration' },
  { id: 'webhook', label: 'Webhook events' },
  { id: 'database', label: 'Database' },
  { id: 'server', label: 'Server rack' },
  { id: 'container', label: 'Container' },
  { id: 'cluster', label: 'Cluster orchestration' },
  { id: 'pipeline', label: 'CI/CD pipeline' },
  { id: 'workflow', label: 'Workflow graph' },
  { id: 'automation', label: 'Automation bolt' },
  { id: 'scheduler', label: 'Task scheduler' },
  { id: 'test', label: 'Test suite' },
  { id: 'bug', label: 'Issue tracker' },
  { id: 'deploy', label: 'Deployment' },
  { id: 'logs', label: 'Logs and tracing' },
  { id: 'search', label: 'Search and discovery' },
  { id: 'vector', label: 'Vector embeddings' },
  { id: 'prompt', label: 'Prompt library' },
  { id: 'model', label: 'Model registry' },
  { id: 'training', label: 'Model training' },
  { id: 'chat', label: 'AI conversation' },
  { id: 'voice', label: 'Voice and speech' },
  { id: 'vision', label: 'Computer vision' },
  { id: 'document', label: 'Document parsing' },
  { id: 'rag', label: 'Knowledge retrieval' },
  { id: 'tool', label: 'Tool calling' },
  { id: 'memory', label: 'Agent memory' },
  { id: 'guardrail', label: 'AI guardrails' },
  { id: 'plugin', label: 'Plugin extension' },
  { id: 'sandbox', label: 'Sandbox environment' },
  { id: 'queue', label: 'Job queue' },
  { id: 'cache', label: 'Cache layer' },
  { id: 'web', label: 'Web application' }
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
  ['bot', ['ai bot', 'chatbot', 'assistant', 'agent', 'copilot', 'llm']],
  ['headset', ['help desk', 'helpdesk', 'help', 'support', 'service desk', 'assistance']],
  ['key', ['password', 'passcode', 'access', 'identity', 'login', 'sign in', 'sso', 'mfa', 'credential']],
  ['pulse', ['network', 'status', 'system', 'monitor', 'uptime', 'vpn', 'wifi', 'wi-fi', 'infrastructure', 'connectivity']],
  ['ticket', ['ticket', 'incident', 'request']],
  ['book', ['knowledge', 'wiki', 'docs', 'documentation', 'manual', 'guide', 'handbook']],
  ['mail', ['mail', 'email', 'outlook', 'inbox', 'collaboration', 'teams', 'messaging']],
  ['cloud', ['cloud', 'drive', 'storage', 'backup', 'sharepoint', 'files', 'workspace']],
  ['chart', ['analytics', 'report', 'dashboard', 'finance', 'billing', 'insights', 'metrics', 'expense']],
  ['shield', ['security', 'antivirus', 'compliance', 'firewall', 'protect', 'privacy']],
  ['spark', ['generative', 'image gen', 'creative ai', 'midjourney', 'dall']],
  ['brain', ['neural', 'brain', 'reasoning', 'cognition']],
  ['chip', ['chip', 'silicon', 'hardware', 'npu', 'gpu']],
  ['terminal', ['terminal', 'shell', 'cli', 'console', 'bash', 'powershell']],
  ['code', ['code', 'editor', 'ide', 'vscode', 'repository', 'source']],
  ['git', ['git', 'commit', 'version control', 'github', 'gitlab']],
  ['pull-request', ['pull request', 'code review', 'merge', 'pr review']],
  ['api', ['api', 'rest', 'graphql', 'endpoint', 'sdk', 'integration']],
  ['webhook', ['webhook', 'event bus', 'callback']],
  ['database', ['database', 'postgres', 'mysql', 'mongo', 'sql', 'table']],
  ['server', ['server', 'hosting', 'vm', 'compute', 'bare metal']],
  ['container', ['container', 'docker', 'image registry', 'podman']],
  ['cluster', ['kubernetes', 'k8s', 'cluster', 'helm', 'orchestration']],
  ['pipeline', ['pipeline', 'ci', 'cd', 'build', 'release']],
  ['workflow', ['workflow', 'flow', 'dag', 'n8n']],
  ['automation', ['automation', 'automate', 'rpa']],
  ['scheduler', ['scheduler', 'cron', 'schedule', 'job runner', 'timer']],
  ['test', ['test', 'qa', 'quality', 'cypress', 'playwright', 'unit']],
  ['bug', ['bug', 'issue', 'defect', 'jira', 'tracker']],
  ['deploy', ['deploy', 'deployment', 'rollout']],
  ['logs', ['log', 'logs', 'trace', 'tracing', 'observability', 'elk', 'splunk']],
  ['search', ['search', 'find', 'lookup', 'elasticsearch']],
  ['vector', ['vector', 'embedding', 'semantic search', 'pinecone']],
  ['prompt', ['prompt', 'template', 'instruction']],
  ['model', ['model', 'registry', 'checkpoint', 'fine-tune']],
  ['training', ['training', 'train', 'dataset', 'eval']],
  ['chat', ['conversation', 'chat', 'messenger', 'discord']],
  ['voice', ['voice', 'speech', 'audio', 'transcribe', 'whisper', 'tts']],
  ['vision', ['vision', 'image recognition', 'ocr', 'camera', 'visual']],
  ['document', ['document parsing', 'document scan', 'pdf', 'scan', 'parse', 'extract']],
  ['rag', ['rag', 'retrieval', 'grounding']],
  ['tool', ['tool', 'function call', 'function calling', 'toolbox']],
  ['memory', ['memory', 'context window', 'session state']],
  ['guardrail', ['guardrail', 'safety', 'moderation', 'policy']],
  ['plugin', ['plugin', 'extension', 'add-on', 'addon', 'marketplace']],
  ['sandbox', ['sandbox', 'isolated', 'playground', 'preview env']],
  ['queue', ['queue', 'message broker', 'kafka', 'rabbitmq', 'celery']],
  ['cache', ['cache', 'redis', 'memcached', 'cdn']],
  ['web', ['web app', 'frontend', 'website', 'portal', 'ui', 'design']]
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

  <symbol id="icon-bot" viewBox="0 0 64 64">
    <path d="M32 18v-7" fill="none" stroke="var(--tone, #2563eb)" stroke-width="3.8" stroke-linecap="round"/>
    <circle cx="32" cy="8" r="4" fill="var(--tone-accent, #ff9b2f)"/>
    <rect x="13" y="18" width="38" height="29" rx="10" fill="var(--tone-soft, #e9f1ff)" stroke="var(--tone, #2563eb)" stroke-width="3.6"/>
    <rect x="7" y="27" width="6" height="12" rx="3" fill="var(--tone, #2563eb)"/>
    <rect x="51" y="27" width="6" height="12" rx="3" fill="var(--tone, #2563eb)"/>
    <circle cx="24" cy="31" r="3.6" fill="var(--tone, #2563eb)"/>
    <circle cx="40" cy="31" r="3.6" fill="var(--tone, #2563eb)"/>
    <path d="M25 39.5h14" fill="none" stroke="var(--tone-accent, #ff9b2f)" stroke-width="3.4" stroke-linecap="round"/>
  </symbol>

  <symbol id="icon-spark" viewBox="0 0 64 64">
    <path d="M30 7c2.6 12.5 6.4 16.3 19 19-12.6 2.7-16.4 6.5-19 19-2.6-12.5-6.4-16.3-19-19 12.6-2.7 16.4-6.5 19-19z" fill="var(--tone-soft, #e9f1ff)" stroke="var(--tone, #2563eb)" stroke-width="3.4" stroke-linejoin="round"/>
    <path d="M51 42c1 4.2 2 5.2 6.2 6.2-4.2 1-5.2 2-6.2 6.2-1-4.2-2-5.2-6.2-6.2 4.2-1 5.2-2 6.2-6.2z" fill="var(--tone-accent, #ff9b2f)"/>
    <circle cx="12" cy="13" r="3" fill="var(--tone-accent, #ff9b2f)"/>
  </symbol>

  <symbol id="icon-brain" viewBox="0 0 64 64">
    <path d="M31 14c-3.5-4-10.5-4.4-14 0-3.6 1.6-5 5.8-3 9.2-4 2.8-4 8.8 0 11.6-1.6 4.4 2 8.8 6.5 8 2.6 2.4 7.4 2 10.5-1.2V14z" fill="var(--tone-soft, #e9f1ff)" stroke="var(--tone, #2563eb)" stroke-width="3.4" stroke-linejoin="round"/>
    <path d="M33 14c3.5-4 10.5-4.4 14 0 3.6 1.6 5 5.8 3 9.2 4 2.8 4 8.8 0 11.6 1.6 4.4-2 8.8-6.5 8-2.6 2.4-7.4 2-10.5-1.2V14z" fill="#ffffff" stroke="var(--tone, #2563eb)" stroke-width="3.4" stroke-linejoin="round"/>
    <circle cx="22" cy="24" r="2.8" fill="var(--tone-accent, #ff9b2f)"/>
    <circle cx="42" cy="24" r="2.8" fill="var(--tone-accent, #ff9b2f)"/>
    <circle cx="32" cy="37" r="3.6" fill="var(--tone-accent, #ff9b2f)"/>
  </symbol>

  <symbol id="icon-chip" viewBox="0 0 64 64">
    <rect x="16" y="16" width="32" height="32" rx="7" fill="var(--tone-soft, #e9f1ff)" stroke="var(--tone, #2563eb)" stroke-width="3.6"/>
    <rect x="24" y="24" width="16" height="16" rx="4" fill="var(--tone-accent, #ff9b2f)"/>
    <path d="M24 9v7M32 9v7M40 9v7M24 48v7M32 48v7M40 48v7M9 24h7M9 32h7M9 40h7M48 24h7M48 32h7M48 40h7" fill="none" stroke="var(--tone, #2563eb)" stroke-width="3.2" stroke-linecap="round"/>
  </symbol>

  <symbol id="icon-terminal" viewBox="0 0 64 64">
    <rect x="7" y="12" width="50" height="40" rx="9" fill="var(--tone-soft, #e9f1ff)" stroke="var(--tone, #2563eb)" stroke-width="3.6"/>
    <path d="M7 21h50" fill="none" stroke="var(--tone, #2563eb)" stroke-width="2.8" opacity=".45"/>
    <path d="M16 28l6 5-6 5M27 38h12" fill="none" stroke="var(--tone-accent, #ff9b2f)" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>
  </symbol>

  <symbol id="icon-code" viewBox="0 0 64 64">
    <rect x="7" y="12" width="50" height="40" rx="9" fill="var(--tone-soft, #e9f1ff)" stroke="var(--tone, #2563eb)" stroke-width="3.6"/>
    <path d="M23 26l-7 6 7 6M41 26l7 6-7 6M35 23l-6 18" fill="none" stroke="var(--tone-accent, #ff9b2f)" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>
  </symbol>

  <symbol id="icon-git" viewBox="0 0 64 64">
    <circle cx="20" cy="15" r="5.5" fill="var(--tone-soft, #e9f1ff)" stroke="var(--tone, #2563eb)" stroke-width="3.4"/>
    <circle cx="20" cy="49" r="5.5" fill="var(--tone-soft, #e9f1ff)" stroke="var(--tone, #2563eb)" stroke-width="3.4"/>
    <circle cx="44" cy="25" r="6" fill="var(--tone-accent, #ff9b2f)" stroke="#ffffff" stroke-width="2.4"/>
    <path d="M20 20.5v23M20 34c0-5 4-9 9-9h9" fill="none" stroke="var(--tone, #2563eb)" stroke-width="3.6" stroke-linecap="round"/>
  </symbol>

  <symbol id="icon-pull-request" viewBox="0 0 64 64">
    <path d="M18 16v16c0 6 4 9 10 9h16M18 50V34" fill="none" stroke="var(--tone, #2563eb)" stroke-width="3.6" stroke-linecap="round"/>
    <circle cx="18" cy="13" r="4.5" fill="var(--tone-accent, #ff9b2f)"/>
    <circle cx="18" cy="51" r="4.5" fill="var(--tone-soft, #e9f1ff)" stroke="var(--tone, #2563eb)" stroke-width="3"/>
    <path d="M39 34l5 6 5-6M44 40V21" fill="none" stroke="var(--tone-accent, #ff9b2f)" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>
  </symbol>

  <symbol id="icon-api" viewBox="0 0 64 64">
    <path d="M22 13c-6 0-8 2-8 7v6c0 3-2 5-5 6 3 1 5 3 5 6v6c0 5 2 7 8 7M42 13c6 0 8 2 8 7v6c0 3 2 5 5 6-3 1-5 3-5 6v6c0 5-2 7-8 7" fill="none" stroke="var(--tone, #2563eb)" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="32" cy="32" r="5.5" fill="var(--tone-accent, #ff9b2f)"/>
  </symbol>

  <symbol id="icon-webhook" viewBox="0 0 64 64">
    <circle cx="32" cy="32" r="8" fill="var(--tone-accent, #ff9b2f)" stroke="#ffffff" stroke-width="2.8"/>
    <circle cx="15" cy="17" r="4.5" fill="var(--tone-soft, #e9f1ff)" stroke="var(--tone, #2563eb)" stroke-width="3"/>
    <circle cx="49" cy="17" r="4.5" fill="var(--tone-soft, #e9f1ff)" stroke="var(--tone, #2563eb)" stroke-width="3"/>
    <circle cx="15" cy="47" r="4.5" fill="var(--tone-soft, #e9f1ff)" stroke="var(--tone, #2563eb)" stroke-width="3"/>
    <circle cx="49" cy="47" r="4.5" fill="var(--tone-soft, #e9f1ff)" stroke="var(--tone, #2563eb)" stroke-width="3"/>
    <path d="M18.5 20.5l9 7M45.5 20.5l-9 7M18.5 43.5l9-7M45.5 43.5l-9-7" fill="none" stroke="var(--tone, #2563eb)" stroke-width="3.2" stroke-linecap="round"/>
  </symbol>

  <symbol id="icon-database" viewBox="0 0 64 64">
    <ellipse cx="32" cy="15" rx="21" ry="8" fill="var(--tone-soft, #e9f1ff)" stroke="var(--tone, #2563eb)" stroke-width="3.6"/>
    <path d="M11 15v34c0 4.4 9.4 8 21 8s21-3.6 21-8V15" fill="#ffffff" stroke="var(--tone, #2563eb)" stroke-width="3.6" stroke-linejoin="round"/>
    <path d="M11 26c0 4.4 9.4 8 21 8s21-3.6 21-8M11 37c0 4.4 9.4 8 21 8s21-3.6 21-8" fill="none" stroke="var(--tone, #2563eb)" stroke-width="3" opacity=".5"/>
    <circle cx="44" cy="15" r="3.5" fill="var(--tone-accent, #ff9b2f)"/>
  </symbol>

  <symbol id="icon-server" viewBox="0 0 64 64">
    <rect x="10" y="10" width="44" height="19" rx="6" fill="var(--tone-soft, #e9f1ff)" stroke="var(--tone, #2563eb)" stroke-width="3.6"/>
    <rect x="10" y="35" width="44" height="19" rx="6" fill="var(--tone-soft, #e9f1ff)" stroke="var(--tone, #2563eb)" stroke-width="3.6"/>
    <circle cx="20" cy="19.5" r="2.8" fill="var(--tone-accent, #ff9b2f)"/>
    <circle cx="20" cy="44.5" r="2.8" fill="var(--tone-accent, #ff9b2f)"/>
    <path d="M28 19.5h18M28 44.5h18" fill="none" stroke="var(--tone, #2563eb)" stroke-width="3.2" stroke-linecap="round" opacity=".65"/>
  </symbol>

  <symbol id="icon-container" viewBox="0 0 64 64">
    <path d="M12 24l20-9 20 9v19l-20 9-20-9V24z" fill="var(--tone-soft, #e9f1ff)" stroke="var(--tone, #2563eb)" stroke-width="3.6" stroke-linejoin="round"/>
    <path d="M12 24l20 9 20-9M32 33v19" fill="none" stroke="var(--tone, #2563eb)" stroke-width="3.2" stroke-linejoin="round"/>
    <rect x="22" y="10" width="20" height="7" rx="3.5" fill="var(--tone-accent, #ff9b2f)"/>
  </symbol>

  <symbol id="icon-cluster" viewBox="0 0 64 64">
    <circle cx="32" cy="15" r="6" fill="var(--tone-accent, #ff9b2f)" stroke="#ffffff" stroke-width="2.4"/>
    <rect x="8" y="40" width="18" height="14" rx="5" fill="var(--tone-soft, #e9f1ff)" stroke="var(--tone, #2563eb)" stroke-width="3.4"/>
    <rect x="38" y="40" width="18" height="14" rx="5" fill="var(--tone-soft, #e9f1ff)" stroke="var(--tone, #2563eb)" stroke-width="3.4"/>
    <path d="M32 21v10M17 40v-5c0-3 3-4 6-4h18c3 0 6 1 6 4v5" fill="none" stroke="var(--tone, #2563eb)" stroke-width="3.4" stroke-linecap="round"/>
  </symbol>

  <symbol id="icon-pipeline" viewBox="0 0 64 64">
    <rect x="7" y="24" width="14" height="16" rx="5" fill="var(--tone-soft, #e9f1ff)" stroke="var(--tone, #2563eb)" stroke-width="3.4"/>
    <rect x="43" y="24" width="14" height="16" rx="5" fill="var(--tone-soft, #e9f1ff)" stroke="var(--tone, #2563eb)" stroke-width="3.4"/>
    <circle cx="32" cy="32" r="8" fill="var(--tone-accent, #ff9b2f)" stroke="#ffffff" stroke-width="2.6"/>
    <path d="M21 32h3M40 32h3M14 17v7M50 17v7M14 40v7M50 40v7" fill="none" stroke="var(--tone, #2563eb)" stroke-width="3.2" stroke-linecap="round"/>
  </symbol>

  <symbol id="icon-workflow" viewBox="0 0 64 64">
    <rect x="8" y="10" width="18" height="14" rx="5" fill="var(--tone-soft, #e9f1ff)" stroke="var(--tone, #2563eb)" stroke-width="3.4"/>
    <rect x="38" y="10" width="18" height="14" rx="5" fill="var(--tone-soft, #e9f1ff)" stroke="var(--tone, #2563eb)" stroke-width="3.4"/>
    <rect x="23" y="40" width="18" height="14" rx="5" fill="var(--tone-accent, #ff9b2f)" stroke="#ffffff" stroke-width="2.4"/>
    <path d="M26 17h12M17 24v9c0 3 2 5 5 5h8M47 24v9c0 3-2 5-5 5h-6" fill="none" stroke="var(--tone, #2563eb)" stroke-width="3.2" stroke-linecap="round"/>
  </symbol>

  <symbol id="icon-automation" viewBox="0 0 64 64">
    <circle cx="32" cy="32" r="21" fill="var(--tone-soft, #e9f1ff)" stroke="var(--tone, #2563eb)" stroke-width="3.6"/>
    <path d="M35 16L22 34h9l-2 14 13-18h-9l2-14z" fill="var(--tone-accent, #ff9b2f)"/>
  </symbol>

  <symbol id="icon-scheduler" viewBox="0 0 64 64">
    <rect x="9" y="14" width="46" height="40" rx="9" fill="var(--tone-soft, #e9f1ff)" stroke="var(--tone, #2563eb)" stroke-width="3.6"/>
    <path d="M9 25h46M21 9v10M43 9v10" fill="none" stroke="var(--tone, #2563eb)" stroke-width="3.6" stroke-linecap="round"/>
    <circle cx="32" cy="39" r="8" fill="#ffffff" stroke="var(--tone, #2563eb)" stroke-width="3"/>
    <path d="M32 35v4l3 2" fill="none" stroke="var(--tone-accent, #ff9b2f)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
  </symbol>

  <symbol id="icon-test" viewBox="0 0 64 64">
    <rect x="10" y="10" width="44" height="44" rx="10" fill="var(--tone-soft, #e9f1ff)" stroke="var(--tone, #2563eb)" stroke-width="3.6"/>
    <path d="M19 24l3 3 5-5M19 39l3 3 5-5" fill="none" stroke="var(--tone-accent, #ff9b2f)" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M33 24h12M33 39h12" fill="none" stroke="var(--tone, #2563eb)" stroke-width="3.4" stroke-linecap="round" opacity=".7"/>
  </symbol>

  <symbol id="icon-bug" viewBox="0 0 64 64">
    <path d="M20 20l-5-5M44 20l5-5" fill="none" stroke="var(--tone, #2563eb)" stroke-width="3.4" stroke-linecap="round"/>
    <ellipse cx="32" cy="36" rx="13" ry="16" fill="var(--tone-soft, #e9f1ff)" stroke="var(--tone, #2563eb)" stroke-width="3.6"/>
    <path d="M32 21v30M19 32h-6M19 40h-6M45 32h6M45 40h6" fill="none" stroke="var(--tone, #2563eb)" stroke-width="3.2" stroke-linecap="round"/>
    <circle cx="27" cy="29" r="2.5" fill="var(--tone-accent, #ff9b2f)"/>
    <circle cx="37" cy="29" r="2.5" fill="var(--tone-accent, #ff9b2f)"/>
  </symbol>

  <symbol id="icon-deploy" viewBox="0 0 64 64">
    <path d="M12 50h40" fill="none" stroke="var(--tone, #2563eb)" stroke-width="4" stroke-linecap="round"/>
    <path d="M32 44V16M22 26l10-10 10 10" fill="none" stroke="var(--tone-accent, #ff9b2f)" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M18 10l1.2 3.2 3.2 1.2-3.2 1.2L18 19l-1.2-3.4-3.2-1.2 3.2-1.2L18 10z" fill="var(--tone, #2563eb)"/>
    <path d="M47 32l.9 2.4 2.4.9-2.4.9-.9 2.4-.9-2.4-2.4-.9 2.4-.9.9-2.4z" fill="var(--tone, #2563eb)" opacity=".65"/>
  </symbol>

  <symbol id="icon-logs" viewBox="0 0 64 64">
    <rect x="8" y="10" width="48" height="44" rx="9" fill="var(--tone-soft, #e9f1ff)" stroke="var(--tone, #2563eb)" stroke-width="3.6"/>
    <circle cx="18" cy="22" r="2.6" fill="var(--tone-accent, #ff9b2f)"/>
    <circle cx="18" cy="32" r="2.6" fill="var(--tone-accent, #ff9b2f)"/>
    <circle cx="18" cy="42" r="2.6" fill="var(--tone-accent, #ff9b2f)"/>
    <path d="M25 22h22M25 32h22M25 42h14" fill="none" stroke="var(--tone, #2563eb)" stroke-width="3.2" stroke-linecap="round" opacity=".72"/>
  </symbol>

  <symbol id="icon-search" viewBox="0 0 64 64">
    <circle cx="28" cy="28" r="15" fill="var(--tone-soft, #e9f1ff)" stroke="var(--tone, #2563eb)" stroke-width="4"/>
    <circle cx="28" cy="28" r="6" fill="none" stroke="var(--tone, #2563eb)" stroke-width="2.4" opacity=".45"/>
    <path d="M39 39l13 13" fill="none" stroke="var(--tone-accent, #ff9b2f)" stroke-width="5" stroke-linecap="round"/>
  </symbol>

  <symbol id="icon-vector" viewBox="0 0 64 64">
    <path d="M12 48V16M12 48h40" fill="none" stroke="var(--tone, #2563eb)" stroke-width="3.2" stroke-linecap="round" opacity=".55"/>
    <path d="M22 40l10-10 12-8M32 30l8 10" fill="none" stroke="var(--tone, #2563eb)" stroke-width="2.6" opacity=".5"/>
    <circle cx="22" cy="40" r="3.4" fill="var(--tone-soft, #e9f1ff)" stroke="var(--tone, #2563eb)" stroke-width="2.8"/>
    <circle cx="40" cy="40" r="3.4" fill="var(--tone-soft, #e9f1ff)" stroke="var(--tone, #2563eb)" stroke-width="2.8"/>
    <circle cx="44" cy="22" r="3.4" fill="var(--tone-soft, #e9f1ff)" stroke="var(--tone, #2563eb)" stroke-width="2.8"/>
    <circle cx="32" cy="30" r="4.6" fill="var(--tone-accent, #ff9b2f)"/>
  </symbol>

  <symbol id="icon-prompt" viewBox="0 0 64 64">
    <path d="M12 15h40a6 6 0 0 1 6 6v20a6 6 0 0 1-6 6H28l-11 8v-8h-5a6 6 0 0 1-6-6V21a6 6 0 0 1 6-6z" fill="var(--tone-soft, #e9f1ff)" stroke="var(--tone, #2563eb)" stroke-width="3.6" stroke-linejoin="round"/>
    <path d="M36 23c.6 3.2 1.6 4.2 4.8 4.8-3.2.6-4.2 1.6-4.8 4.8-.6-3.2-1.6-4.2-4.8-4.8 3.2-.6 4.2-1.6 4.8-4.8z" fill="var(--tone-accent, #ff9b2f)"/>
    <path d="M19 27h8M19 35h10" fill="none" stroke="var(--tone, #2563eb)" stroke-width="3" stroke-linecap="round" opacity=".6"/>
  </symbol>

  <symbol id="icon-model" viewBox="0 0 64 64">
    <path d="M32 8l21 12v24L32 56 11 44V20L32 8z" fill="var(--tone-soft, #e9f1ff)" stroke="var(--tone, #2563eb)" stroke-width="3.6" stroke-linejoin="round"/>
    <path d="M11 20l21 12 21-12M32 32v24" fill="none" stroke="var(--tone, #2563eb)" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M32 20l6 3.5v7L32 34l-6-3.5v-7L32 20z" fill="var(--tone-accent, #ff9b2f)"/>
  </symbol>

  <symbol id="icon-training" viewBox="0 0 64 64">
    <path d="M12 14v38h40" fill="none" stroke="var(--tone, #2563eb)" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M16 20c10 2 14 14 22 18 4 2 8 2 12 1" fill="none" stroke="var(--tone-accent, #ff9b2f)" stroke-width="3.8" stroke-linecap="round"/>
    <circle cx="22" cy="26" r="3" fill="var(--tone-soft, #e9f1ff)" stroke="var(--tone, #2563eb)" stroke-width="2.6"/>
    <circle cx="36" cy="35" r="3" fill="var(--tone-soft, #e9f1ff)" stroke="var(--tone, #2563eb)" stroke-width="2.6"/>
    <circle cx="50" cy="39" r="3" fill="var(--tone-accent, #ff9b2f)"/>
  </symbol>

  <symbol id="icon-chat" viewBox="0 0 64 64">
    <path d="M10 15h30a6 6 0 0 1 6 6v11a6 6 0 0 1-6 6H24l-9 7v-7h-5a6 6 0 0 1-6-6V21a6 6 0 0 1 6-6z" fill="var(--tone-soft, #e9f1ff)" stroke="var(--tone, #2563eb)" stroke-width="3.6" stroke-linejoin="round"/>
    <path d="M35 34h12a6 6 0 0 1 6 6v8a6 6 0 0 1-6 6h-3v5l-7-5h-2" fill="#ffffff" stroke="var(--tone, #2563eb)" stroke-width="3.4" stroke-linejoin="round"/>
    <circle cx="20" cy="26.5" r="2.4" fill="var(--tone-accent, #ff9b2f)"/>
    <circle cx="28" cy="26.5" r="2.4" fill="var(--tone-accent, #ff9b2f)"/>
    <circle cx="36" cy="26.5" r="2.4" fill="var(--tone-accent, #ff9b2f)"/>
  </symbol>

  <symbol id="icon-voice" viewBox="0 0 64 64">
    <rect x="24" y="9" width="16" height="28" rx="8" fill="var(--tone-soft, #e9f1ff)" stroke="var(--tone, #2563eb)" stroke-width="3.6"/>
    <path d="M16 30a16 16 0 0 0 32 0M32 46v8M24 54h16" fill="none" stroke="var(--tone, #2563eb)" stroke-width="3.6" stroke-linecap="round"/>
    <path d="M43 20c2.5 3 2.5 9 0 12M50 15c5 6 5 18 0 24" fill="none" stroke="var(--tone-accent, #ff9b2f)" stroke-width="3.2" stroke-linecap="round" opacity=".85"/>
  </symbol>

  <symbol id="icon-vision" viewBox="0 0 64 64">
    <path d="M6 32s10-15 26-15 26 15 26 15-10 15-26 15S6 32 6 32z" fill="var(--tone-soft, #e9f1ff)" stroke="var(--tone, #2563eb)" stroke-width="3.6" stroke-linejoin="round"/>
    <circle cx="32" cy="32" r="9" fill="#ffffff" stroke="var(--tone, #2563eb)" stroke-width="3.4"/>
    <circle cx="32" cy="32" r="4.5" fill="var(--tone-accent, #ff9b2f)"/>
    <path d="M10 12v7M10 12h7M54 12v7M54 12h-7" fill="none" stroke="var(--tone-accent, #ff9b2f)" stroke-width="3" stroke-linecap="round" opacity=".75"/>
  </symbol>

  <symbol id="icon-document" viewBox="0 0 64 64">
    <path d="M16 8h22l12 12v36a4 4 0 0 1-4 4H16a4 4 0 0 1-4-4V12a4 4 0 0 1 4-4z" fill="var(--tone-soft, #e9f1ff)" stroke="var(--tone, #2563eb)" stroke-width="3.6" stroke-linejoin="round"/>
    <path d="M38 8v12h12" fill="none" stroke="var(--tone, #2563eb)" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M20 29h24M20 37h24M20 45h13" fill="none" stroke="var(--tone, #2563eb)" stroke-width="3" stroke-linecap="round" opacity=".6"/>
    <circle cx="44" cy="47" r="6" fill="var(--tone-accent, #ff9b2f)" stroke="#ffffff" stroke-width="2.4"/>
  </symbol>

  <symbol id="icon-rag" viewBox="0 0 64 64">
    <path d="M12 14h18a6 6 0 0 1 6 6v30a6 6 0 0 0-6-5H12V14z" fill="var(--tone-soft, #e9f1ff)" stroke="var(--tone, #2563eb)" stroke-width="3.4" stroke-linejoin="round"/>
    <path d="M52 14H34a6 6 0 0 0-6 6v30a6 6 0 0 1 6-5h18V14z" fill="#ffffff" stroke="var(--tone, #2563eb)" stroke-width="3.4" stroke-linejoin="round"/>
    <path d="M28 48V20" fill="none" stroke="var(--tone, #2563eb)" stroke-width="3" stroke-linejoin="round"/>
    <path d="M41 27l5 5-5 5" fill="none" stroke="var(--tone-accent, #ff9b2f)" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>
  </symbol>

  <symbol id="icon-tool" viewBox="0 0 64 64">
    <path d="M47 14a11 11 0 0 1-13 14L17 45a5 5 0 0 1-7-7l17-17A11 11 0 0 1 41 8l-6 6 4 4 6-6z" fill="var(--tone-soft, #e9f1ff)" stroke="var(--tone, #2563eb)" stroke-width="3.6" stroke-linejoin="round"/>
    <circle cx="19" cy="45" r="2.6" fill="var(--tone-accent, #ff9b2f)"/>
  </symbol>

  <symbol id="icon-memory" viewBox="0 0 64 64">
    <rect x="10" y="14" width="44" height="36" rx="8" fill="var(--tone-soft, #e9f1ff)" stroke="var(--tone, #2563eb)" stroke-width="3.6"/>
    <path d="M18 14V9M28 14V9M38 14V9M48 14V9M18 50v5M28 50v5M38 50v5M48 50v5" fill="none" stroke="var(--tone, #2563eb)" stroke-width="3" stroke-linecap="round"/>
    <rect x="20" y="23" width="24" height="18" rx="4" fill="#ffffff" stroke="var(--tone, #2563eb)" stroke-width="2.8"/>
    <path d="M32 26c.5 2.6 1.4 3.5 4 4-2.6.5-3.5 1.4-4 4-.5-2.6-1.4-3.5-4-4 2.6-.5 3.5-1.4 4-4z" fill="var(--tone-accent, #ff9b2f)"/>
  </symbol>

  <symbol id="icon-guardrail" viewBox="0 0 64 64">
    <rect x="10" y="12" width="44" height="40" rx="10" fill="var(--tone-soft, #e9f1ff)" stroke="var(--tone, #2563eb)" stroke-width="3.6"/>
    <path d="M18 12v40M46 12v40M10 26h44M10 38h44" fill="none" stroke="var(--tone, #2563eb)" stroke-width="2.8" opacity=".4"/>
    <circle cx="32" cy="32" r="8.5" fill="var(--tone-accent, #ff9b2f)" stroke="#ffffff" stroke-width="2.6"/>
    <path d="M29 32l2 2 4-4" fill="none" stroke="#ffffff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
  </symbol>

  <symbol id="icon-plugin" viewBox="0 0 64 64">
    <path d="M14 14h10a5 5 0 0 1 10 0h10v10a5 5 0 0 0 0 10v10H34a5 5 0 0 1-10 0H14V34a5 5 0 0 0 0-10V14z" fill="var(--tone-soft, #e9f1ff)" stroke="var(--tone, #2563eb)" stroke-width="3.6" stroke-linejoin="round"/>
    <circle cx="32" cy="32" r="4" fill="var(--tone-accent, #ff9b2f)"/>
  </symbol>

  <symbol id="icon-sandbox" viewBox="0 0 64 64">
    <rect x="8" y="8" width="48" height="48" rx="10" fill="none" stroke="var(--tone, #2563eb)" stroke-width="3.2" stroke-dasharray="6 5" opacity=".7"/>
    <path d="M26 18v11l-7 15a4 4 0 0 0 3.6 6h18.8a4 4 0 0 0 3.6-6l-7-15V18M23 18h18" fill="var(--tone-soft, #e9f1ff)" stroke="var(--tone, #2563eb)" stroke-width="3.4" stroke-linejoin="round"/>
    <path d="M23 36h18" fill="none" stroke="var(--tone-accent, #ff9b2f)" stroke-width="3.6" stroke-linecap="round"/>
    <circle cx="29" cy="42" r="2" fill="var(--tone-accent, #ff9b2f)"/>
    <circle cx="36" cy="44" r="2" fill="var(--tone-accent, #ff9b2f)"/>
  </symbol>

  <symbol id="icon-queue" viewBox="0 0 64 64">
    <rect x="9" y="13" width="30" height="10" rx="5" fill="var(--tone-soft, #e9f1ff)" stroke="var(--tone, #2563eb)" stroke-width="3.4"/>
    <rect x="9" y="27" width="24" height="10" rx="5" fill="var(--tone-soft, #e9f1ff)" stroke="var(--tone, #2563eb)" stroke-width="3.4"/>
    <rect x="9" y="41" width="30" height="10" rx="5" fill="var(--tone-soft, #e9f1ff)" stroke="var(--tone, #2563eb)" stroke-width="3.4"/>
    <path d="M43 22h7l-4-4M43 32h11M43 46h7l-4 4" fill="none" stroke="var(--tone-accent, #ff9b2f)" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>
  </symbol>

  <symbol id="icon-cache" viewBox="0 0 64 64">
    <ellipse cx="32" cy="16" rx="21" ry="7" fill="var(--tone-soft, #e9f1ff)" stroke="var(--tone, #2563eb)" stroke-width="3.4"/>
    <path d="M11 16v10c0 3.9 9.4 7 21 7s21-3.1 21-7V16M11 32v12c0 3.9 9.4 7 21 7s21-3.1 21-7V32" fill="none" stroke="var(--tone, #2563eb)" stroke-width="3.4" stroke-linejoin="round"/>
    <path d="M34 12l-7 11h6l-2 9 8-12h-6l1-8z" fill="var(--tone-accent, #ff9b2f)"/>
  </symbol>

  <symbol id="icon-web" viewBox="0 0 64 64">
    <rect x="7" y="11" width="50" height="42" rx="9" fill="var(--tone-soft, #e9f1ff)" stroke="var(--tone, #2563eb)" stroke-width="3.6"/>
    <path d="M7 22h50" fill="none" stroke="var(--tone, #2563eb)" stroke-width="3" opacity=".55"/>
    <circle cx="16" cy="16.5" r="2" fill="var(--tone-accent, #ff9b2f)"/>
    <circle cx="23" cy="16.5" r="2" fill="var(--tone, #2563eb)" opacity=".5"/>
    <circle cx="32" cy="38" r="10" fill="#ffffff" stroke="var(--tone, #2563eb)" stroke-width="3.2"/>
    <path d="M22 38h20M32 28c-4 3-4 17 0 20M32 28c4 3 4 17 0 20" fill="none" stroke="var(--tone-accent, #ff9b2f)" stroke-width="2.6" opacity=".8"/>
  </symbol>
</svg>`;

export function injectIconSprite() {
  if (document.querySelector('.icon-sprite')) return;
  const holder = document.createElement('div');
  holder.innerHTML = ICON_SPRITE.trim();
  const sprite = holder.firstElementChild;
  if (sprite) document.body.prepend(sprite);
}
