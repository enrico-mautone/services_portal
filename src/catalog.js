/* Shared catalog metadata and demo data for Mummi Service Portal. */

export const ICONS = [
  'headset', 'key', 'pulse', 'ticket', 'book', 'mail', 'cloud', 'chart', 'shield', 'layers',
  'bot', 'spark', 'brain', 'chip', 'terminal', 'code', 'git', 'pull-request', 'api', 'webhook',
  'database', 'server', 'container', 'cluster', 'pipeline', 'workflow', 'automation', 'scheduler', 'test', 'bug',
  'deploy', 'logs', 'search', 'vector', 'prompt', 'model', 'training', 'chat', 'voice', 'vision',
  'document', 'rag', 'tool', 'memory', 'guardrail', 'plugin', 'sandbox', 'queue', 'cache', 'web'
];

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

/** Pick a fitting icon from the display name. Falls back to the generic stack icon. */
export function inferIcon(displayName) {
  const haystack = String(displayName || '').toLowerCase();
  for (const [icon, keywords] of ICON_RULES) {
    if (keywords.some((keyword) => haystack.includes(keyword))) return icon;
  }
  return 'layers';
}
