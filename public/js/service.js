/* Destination pages for the built-in demo services (plus a friendly fallback). */

import { injectIconSprite, safeIcon, safeTheme, serviceIcon } from './icons.js';

const UI = {
  arrowLeft:
    '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M11.5 4.5L6 10l5.5 5.5M6.4 10H16"/></svg>',
  arrowRight:
    '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M8.5 4.5L14 10l-5.5 5.5M13.6 10H4"/></svg>',
  mail:
    '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><rect x="2.8" y="4.5" width="14.4" height="11" rx="3"/><path d="M3.5 6.5l5.4 4.1a1.8 1.8 0 0 0 2.2 0l5.4-4.1"/></svg>',
  phone:
    '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M5.1 3.4h2.5l1.2 3.1-1.6 1.2a10 10 0 0 0 4.9 4.9l1.2-1.6 3.1 1.2v2.5a1.7 1.7 0 0 1-1.9 1.7A12.6 12.6 0 0 1 3.4 5.3a1.7 1.7 0 0 1 1.7-1.9z"/></svg>',
  spark:
    '<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true" focusable="false"><path d="M8 1.5c.55 3.3 1.7 4.45 5 5-3.3.55-4.45 1.7-5 5-.55-3.3-1.7-4.45-5-5 3.3-.55 4.45-1.7 5-5z"/></svg>',
  chevron:
    '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M5.5 8l4.5 4.5L14.5 8"/></svg>'
};

const PAGES = {
  'it-help-desk': {
    name: 'IT Help Desk',
    kicker: 'IT Support',
    theme: 'azure',
    icon: 'headset',
    titleLead: 'Help is closer',
    titleAccent: 'than you think.',
    intro:
      'From forgotten passwords to a laptop that won’t connect, the IT Help Desk is your first stop for friendly, fast support. Tell us what’s slowing you down and we’ll take it from there.',
    badges: ['Open 24/7', 'First response under 2 hours', 'Walk-in: HQ, Floor 2'],
    actions: [
      { label: 'Email the help desk', href: 'mailto:it-help@mummi.example', icon: 'mail', style: 'primary' },
      { label: 'View all services', href: '/', icon: 'arrowRight', style: 'ghost' }
    ],
    emblem: { top: 'Here to help', bottom: '24/7 coverage' },
    highlightsEyebrow: 'Start here',
    highlightsTitle: 'What can we help with?',
    highlights: [
      {
        icon: 'key',
        title: 'Account & access',
        text: 'Locked out, stuck on an MFA prompt, or need permissions that require a second look.',
        tag: 'Most requested'
      },
      {
        icon: 'cloud',
        title: 'Software & apps',
        text: 'Install requests, licence questions, and help with the tools you rely on every day.',
        tag: 'Same-day'
      },
      {
        icon: 'pulse',
        title: 'Devices & connectivity',
        text: 'Laptop setup, peripherals, Wi-Fi drops, and everything in between — on site or remote.',
        tag: 'Remote friendly'
      },
      {
        icon: 'shield',
        title: 'Security concerns',
        text: 'Suspicious email or a lost device? Report it here first and we’ll take the lead.',
        tag: 'Priority'
      }
    ],
    stepsTitle: 'From “uh-oh” to fixed, in three steps',
    steps: [
      {
        title: 'Tell us what’s happening',
        text: 'Email the help desk or drop by with a short description of the issue and what you were doing when it started.'
      },
      {
        title: 'We triage and respond',
        text: 'We’ll confirm we’ve got your request, ask for anything missing, and set a clear next step within two business hours.'
      },
      {
        title: 'Fix, follow up, done',
        text: 'We solve it together, then check in to make sure everything still works the way you need it to.'
      }
    ],
    faqs: [
      {
        q: 'What counts as an urgent issue?',
        a: 'Anything that stops you working or affects more than one person: a locked account before a meeting, a device that won’t boot, a suspected security incident, or an outage affecting a shared tool. Say so in your subject line and we’ll prioritise it.'
      },
      {
        q: 'Can you help if I’m working remotely?',
        a: 'Absolutely. Most requests are handled remotely over a quick screen share. For hardware faults we arrange a courier swap or ship a loan device while yours is repaired.'
      },
      {
        q: 'Where do I check if a tool is down?',
        a: 'Start with the Network & Systems page in this portal. If you suspect a wider outage, mention it on your ticket so we can link it to any open incident.'
      }
    ],
    glance: [
      { label: 'Hours', value: '24/7 for urgent issues · 8:00–18:00 for general requests' },
      { label: 'First response', value: 'Under 2 hours on business days' },
      { label: 'Walk-in', value: 'HQ, Floor 2, East wing' },
      { label: 'Email', value: 'it-help@mummi.example' },
      { label: 'Phone', value: 'ext. 2200' }
    ],
    note: {
      icon: 'ticket',
      title: 'Before you write',
      text: 'Have your device name, a screenshot if you can, and a note of what you were doing when the trouble started. It cuts the back-and-forth in half.'
    },
    contact: {
      title: 'Still stuck?',
      text: 'Send us the details and we’ll turn it into a ticket right away.',
      email: 'it-help@mummi.example',
      emailLabel: 'Email the help desk',
      phone: '+15550142200',
      phoneLabel: 'Call ext. 2200'
    }
  },

  'password-access': {
    name: 'Password & Access',
    kicker: 'Identity & Access',
    theme: 'amber',
    icon: 'key',
    titleLead: 'Get back in.',
    titleAccent: 'Keep everyone else out.',
    intro:
      'Reset your password, set up multi-factor authentication, or request access to the tools you need — without waiting on hold.',
    badges: ['Self-service resets', 'MFA in under 3 minutes', 'Access reviews every quarter'],
    actions: [
      { label: 'Email the security team', href: 'mailto:security@mummi.example', icon: 'mail', style: 'primary' },
      { label: 'Back to all services', href: '/', icon: 'arrowRight', style: 'ghost' }
    ],
    emblem: { top: 'Protected by design', bottom: 'MFA ready' },
    highlightsEyebrow: 'Everyday access',
    highlightsTitle: 'What do you need to do?',
    highlights: [
      {
        icon: 'key',
        title: 'Reset your password',
        text: 'Use the self-service reset flow from the sign-in page. It takes about two minutes and works from any device.',
        tag: '≈ 2 minutes'
      },
      {
        icon: 'shield',
        title: 'Set up MFA',
        text: 'Add a second sign-in step to your account. We recommend an authenticator app or a passkey for the strongest protection.',
        tag: 'Recommended'
      },
      {
        icon: 'mail',
        title: 'Unlock an account',
        text: 'Accounts lock automatically after five failed attempts. Wait 15 minutes, or contact the service desk to unlock immediately.',
        tag: 'Instant'
      },
      {
        icon: 'layers',
        title: 'Request app access',
        text: 'Need a new tool or a wider role? Get your manager’s approval, then open an access request and we’ll take it from there.',
        tag: '1–2 business days'
      }
    ],
    stepsTitle: 'Reset your password in three steps',
    steps: [
      {
        title: 'Open the sign-in page',
        text: 'Go to the application you’re trying to reach and choose “Sign in”, then select “Forgot password?” below the form.'
      },
      {
        title: 'Verify it’s you',
        text: 'Confirm your work email and approve the prompt on your phone or authenticator app. If you’re locked out of MFA, contact the service desk.'
      },
      {
        title: 'Create a fresh passphrase',
        text: 'Choose something new — at least 14 characters or four unrelated words — and update your saved password on every device.'
      }
    ],
    faqs: [
      {
        q: 'Why am I asked for MFA so often?',
        a: 'We use risk-based prompts. Signing in from a new device, a new location, or after a long break triggers an extra check. On your usual laptop and phone you can choose “Remember this device” to reduce prompts.'
      },
      {
        q: 'Can I reuse a password I’ve used before?',
        a: 'No. The portal blocks the last ten passwords and checks new ones against known breach lists. Reusing a passphrase is the fastest way for one leak to become two.'
      },
      {
        q: 'What makes a strong passphrase?',
        a: 'Length beats complexity. Four or five unrelated words are easy to remember and hard to guess. Avoid names, dates, and anything you’ve posted publicly.'
      }
    ],
    glance: [
      { label: 'Self-service reset', value: 'Available 24/7 from the sign-in page' },
      { label: 'MFA support', value: 'Mon–Fri, 8:00–18:00' },
      { label: 'Access requests', value: 'Approved within 1–2 business days' },
      { label: 'Security team', value: 'security@mummi.example' },
      { label: 'Urgent lockout', value: 'ext. 2200' }
    ],
    note: {
      icon: 'shield',
      title: 'We’ll never ask for your password',
      text: 'Mummi IT will never request your password by email, chat, or phone. If someone does, don’t reply — forward the message to security@mummi.example and we’ll take a look.'
    },
    contact: {
      title: 'Locked out right now?',
      text: 'Tell us what you can and can’t reach, and we’ll get you moving again.',
      email: 'security@mummi.example',
      emailLabel: 'Email the security team',
      phone: '+15550142200',
      phoneLabel: 'Call ext. 2200'
    }
  },

  'network-status': {
    name: 'Network & Systems',
    kicker: 'Infrastructure',
    theme: 'emerald',
    icon: 'pulse',
    titleLead: 'Everything connected.',
    titleAccent: 'Everything visible.',
    intro:
      'A clear snapshot of the systems Mummi runs on, plus what to check — and who to tell — when something feels off.',
    badges: [
      { label: 'All systems operational', tone: 'ok' },
      'Maintenance window: Sundays 02:00–04:00',
      'Monitored 24/7'
    ],
    actions: [
      { label: 'Report a network issue', href: 'mailto:noc@mummi.example', icon: 'mail', style: 'primary' },
      { label: 'Jump to system status', href: '#systems', icon: 'arrowRight', style: 'ghost' }
    ],
    emblem: { top: 'All systems go', bottom: '6 services online' },
    systems: {
      eyebrow: 'Service status',
      title: 'System status',
      note: 'Local snapshot · 6 services',
      items: [
        {
          icon: 'pulse',
          name: 'Office Wi-Fi',
          detail: 'Floors 1–4, guest network, and meeting rooms',
          uptime: '99.98% · 90 days'
        },
        {
          icon: 'shield',
          name: 'VPN Gateway',
          detail: 'Remote access for all staff and contractors',
          uptime: '99.95% · 90 days'
        },
        {
          icon: 'mail',
          name: 'Email & Calendar',
          detail: 'Mail, shared calendars, and distribution lists',
          uptime: '99.99% · 90 days'
        },
        {
          icon: 'cloud',
          name: 'File Storage',
          detail: 'Shared drives, team folders, and nightly backups',
          uptime: '99.97% · 90 days'
        },
        {
          icon: 'layers',
          name: 'Cloud Apps',
          detail: 'Collaboration and productivity suite',
          uptime: '99.96% · 90 days'
        },
        {
          icon: 'ticket',
          name: 'Print Services',
          detail: 'Floor printers and badge release',
          uptime: '99.91% · 90 days'
        }
      ]
    },
    highlightsEyebrow: 'Troubleshooting',
    highlightsTitle: 'If something feels off, try this first',
    highlights: [
      {
        icon: 'pulse',
        title: 'Wi-Fi keeps dropping',
        text: 'Toggle Wi-Fi off and on, forget and rejoin “Mummi-Staff”, then move closer to an access point. Still flaky? Note the room number for us.',
        tag: 'Quick fix'
      },
      {
        icon: 'cloud',
        title: 'Files won’t sync',
        text: 'Check you’re signed in to the sync app, confirm you have free disk space, and restart it once. Don’t rename a shared folder while it syncs.',
        tag: '2 minutes'
      },
      {
        icon: 'shield',
        title: 'VPN won’t connect',
        text: 'Make sure you have a working internet connection and re-enter your credentials. If the client hangs on “Authenticating”, send us the time it happened.',
        tag: 'Remote'
      },
      {
        icon: 'mail',
        title: 'Email is delayed',
        text: 'Refresh the mailbox and check the status board. Delays over 15 minutes are usually upstream — tell the service desk so we can confirm.',
        tag: 'Check status'
      }
    ],
    stepsTitle: 'Before you report an issue',
    steps: [
      {
        title: 'Check the status board',
        text: 'Look through the systems above. If a component is already flagged, we’re on it — no need to raise a separate ticket.'
      },
      {
        title: 'Try one clean reconnect',
        text: 'Toggle the connection, restart the app, or sign out and back in. One careful retry fixes most glitches and saves you a wait.'
      },
      {
        title: 'Send us the details',
        text: 'Email noc@mummi.example with your device name, the time it happened, the exact error, and which network you’re on.'
      }
    ],
    faqs: [
      {
        q: 'How often is this status page updated?',
        a: 'This page is a local snapshot bundled with the portal for quick reference. During an active incident, the service desk sends updates by email and posts a banner on the intranet home page.'
      },
      {
        q: 'When is planned maintenance?',
        a: 'Regular maintenance happens on Sundays between 02:00 and 04:00. Systems may briefly blip during that window; we announce larger changes by email at least two working days ahead.'
      },
      {
        q: 'Who do I call during a major outage?',
        a: 'Call ext. 2200 and choose option 2 for urgent infrastructure. If the phones are affected too, email noc@mummi.example — the on-call engineer monitors it throughout.'
      }
    ],
    glance: [
      { label: 'Monitoring', value: '24/7 across core services' },
      { label: 'Maintenance window', value: 'Sundays, 02:00–04:00' },
      { label: 'Urgent escalation', value: 'ext. 2200 · option 2' },
      { label: 'NOC email', value: 'noc@mummi.example' },
      { label: 'Backups', value: 'Nightly, kept for 30 days' }
    ],
    note: {
      icon: 'pulse',
      title: 'About this snapshot',
      text: 'Status details here are a local reference bundled with the portal. For confirmation during a major outage, call ext. 2200 or check your inbox for an incident notice.'
    },
    contact: {
      title: 'Seeing something we’re not?',
      text: 'Send the device name, time, and exact error — we’ll take it from there.',
      email: 'noc@mummi.example',
      emailLabel: 'Email the NOC',
      phone: '+15550142200',
      phoneLabel: 'Call ext. 2200 · option 2'
    }
  }
};

const FALLBACK_PAGE = {
  name: 'Service destination',
  kicker: 'Internal destination',
  theme: 'azure',
  icon: 'layers',
  titleLead: 'No bundled page',
  titleAccent: 'for this path yet.',
  intro:
    'This internal /services address doesn’t match one of the built-in demo pages. If you added this service yourself, edit it in the portal and point its Address at the full https:// link for the tool.',
  badges: ['Internal /services path', 'Three built-in demo pages'],
  actions: [{ label: 'Back to the portal', href: '/', icon: 'arrowLeft', style: 'primary' }],
  emblem: { top: 'One quick tweak', bottom: 'Point it anywhere' },
  highlightsEyebrow: 'How to fix it',
  highlightsTitle: 'Two ways forward',
  highlights: [
    {
      icon: 'layers',
      title: 'Use a full web address',
      text: 'Edit the card in the portal and paste the complete https:// link for the tool. External links open directly in a new tab.',
      tag: 'Recommended'
    },
    {
      icon: 'headset',
      title: 'Try one of the demos',
      text: 'The three bundled services — IT Help Desk, Password & Access, and Network & Systems — each have a ready-made page. Keep their paths intact.',
      tag: 'Bundled'
    }
  ],
  stepsTitle: 'Update the card in three steps',
  steps: [
    {
      title: 'Open the portal',
      text: 'Return to the service hub and switch on Configure in the top-right corner.'
    },
    {
      title: 'Edit this card',
      text: 'Click the card to open its settings, then replace the Address with the tool’s real https:// link.'
    },
    {
      title: 'Save and test',
      text: 'Save your changes, then click the card again. It will open the new destination in a fresh tab.'
    }
  ],
  faqs: [],
  glance: [
    { label: 'Address type', value: 'Internal /services path' },
    {
      label: 'Bundled pages',
      value: '/services/it-help-desk, /services/password-access, /services/network-status'
    },
    { label: 'External links', value: 'Use the full https:// address' }
  ],
  note: {
    icon: 'layers',
    title: 'Why this happens',
    text: 'Internal paths that start with / are treated as portal routes. Only the three demo pages exist offline, so other /services paths land on this friendly fallback.'
  },
  contact: null
};

/* --------------------------------- Template -------------------------------- */

function slugFromLocation() {
  const match = window.location.pathname.match(/^\/services\/([^/]+)\/?$/);
  if (!match) return '';
  try {
    return decodeURIComponent(match[1]).toLowerCase();
  } catch {
    return '';
  }
}

function renderBadge(badge) {
  if (typeof badge === 'string') return `<li class="svc-pill">${badge}</li>`;
  return `<li class="svc-pill svc-pill--${badge.tone || 'ok'}"><span class="svc-pill-dot" aria-hidden="true"></span>${badge.label}</li>`;
}

function renderAction(action) {
  const style = action.style === 'ghost' ? 'svc-btn--ghost' : 'svc-btn--primary';
  return `<a class="svc-btn ${style}" href="${action.href}">${action.icon ? UI[action.icon] || '' : ''}<span>${action.label}</span></a>`;
}

function renderHero(page, icon) {
  const badges = (page.badges || []).map(renderBadge).join('');
  const actions = (page.actions || []).map(renderAction).join('');
  const emblem = page.emblem || { top: 'Mummi IT', bottom: 'Self-service' };

  return `
    <section class="svc-hero" aria-labelledby="svc-title">
      <div class="svc-hero-copy">
        <p class="svc-crumb">
          <a href="/">Service Portal</a>
          <span aria-hidden="true">/</span>
          <span>${page.kicker}</span>
        </p>
        <h1 id="svc-title">${page.titleLead} <span class="svc-title-accent">${page.titleAccent}</span></h1>
        <p class="svc-intro">${page.intro}</p>
        <ul class="svc-pills" aria-label="Service highlights">${badges}</ul>
        <div class="svc-actions">${actions}</div>
      </div>

      <div class="svc-emblem" aria-hidden="true">
        <span class="svc-emblem-glow"></span>
        <span class="svc-emblem-ring svc-emblem-ring--outer"></span>
        <span class="svc-emblem-ring svc-emblem-ring--inner"></span>
        <span class="svc-emblem-tile">${serviceIcon(icon, 'svc-emblem-icon')}</span>
        <span class="svc-emblem-chip svc-emblem-chip--top">${UI.spark}<span>${emblem.top}</span></span>
        <span class="svc-emblem-chip svc-emblem-chip--bottom"><span class="svc-emblem-chip-dot"></span>${emblem.bottom}</span>
        <span class="svc-emblem-dot svc-emblem-dot--one"></span>
        <span class="svc-emblem-dot svc-emblem-dot--two"></span>
      </div>
    </section>`;
}

function renderSystems(systems) {
  if (!systems) return '';
  const rows = systems.items
    .map(
      (item) => `
        <li class="svc-system">
          <span class="svc-system-icon" aria-hidden="true">${serviceIcon(item.icon || 'pulse')}</span>
          <span class="svc-system-copy">
            <span class="svc-system-name">${item.name}</span>
            <span class="svc-system-detail">${item.detail}</span>
          </span>
          <span class="svc-system-side">
            <span class="svc-system-uptime">${item.uptime}</span>
            <span class="svc-status"><span class="svc-status-dot" aria-hidden="true"></span>${item.status || 'Operational'}</span>
          </span>
        </li>`
    )
    .join('');

  return `
    <section class="svc-card svc-systems-card" id="systems" aria-labelledby="systems-title">
      <header class="svc-section-head">
        <div>
          <p class="svc-eyebrow">${systems.eyebrow}</p>
          <h2 id="systems-title">${systems.title}</h2>
        </div>
        <span class="svc-updated">${systems.note}</span>
      </header>
      <ul class="svc-systems">${rows}</ul>
    </section>`;
}

function renderHighlights(page) {
  if (!page.highlights || page.highlights.length === 0) return '';
  const cards = page.highlights
    .map(
      (item) => `
        <article class="svc-highlight">
          <div class="svc-highlight-top">
            <span class="svc-highlight-icon" aria-hidden="true">${serviceIcon(item.icon || 'layers')}</span>
            ${item.tag ? `<span class="svc-tag">${item.tag}</span>` : ''}
          </div>
          <h3>${item.title}</h3>
          <p>${item.text}</p>
        </article>`
    )
    .join('');

  return `
    <section class="svc-card" aria-labelledby="highlights-title">
      <header class="svc-section-head">
        <div>
          <p class="svc-eyebrow">${page.highlightsEyebrow || 'Start here'}</p>
          <h2 id="highlights-title">${page.highlightsTitle}</h2>
        </div>
      </header>
      <div class="svc-highlights">${cards}</div>
    </section>`;
}

function renderSteps(page) {
  if (!page.steps || page.steps.length === 0) return '';
  const steps = page.steps
    .map(
      (step, index) => `
        <li class="svc-step">
          <span class="svc-step-number" aria-hidden="true">${index + 1}</span>
          <h3>${step.title}</h3>
          <p>${step.text}</p>
        </li>`
    )
    .join('');

  return `
    <section class="svc-card" aria-labelledby="steps-title">
      <header class="svc-section-head">
        <div>
          <p class="svc-eyebrow">How it works</p>
          <h2 id="steps-title">${page.stepsTitle}</h2>
        </div>
      </header>
      <ol class="svc-steps">${steps}</ol>
    </section>`;
}

function renderFaqs(page) {
  if (!page.faqs || page.faqs.length === 0) return '';
  const items = page.faqs
    .map(
      (faq) => `
        <details class="svc-faq">
          <summary>
            <span>${faq.q}</span>
            <span class="svc-faq-chevron" aria-hidden="true">${UI.chevron}</span>
          </summary>
          <p>${faq.a}</p>
        </details>`
    )
    .join('');

  return `
    <section class="svc-card" aria-labelledby="faq-title">
      <header class="svc-section-head">
        <div>
          <p class="svc-eyebrow">Good to know</p>
          <h2 id="faq-title">Common questions</h2>
        </div>
      </header>
      <div class="svc-faqs">${items}</div>
    </section>`;
}

function renderAside(page) {
  const glance = page.glance
    .map(
      (item) => `
        <div class="svc-glance-row">
          <dt>${item.label}</dt>
          <dd>${item.value}</dd>
        </div>`
    )
    .join('');

  const note = page.note
    ? `
      <section class="svc-note" aria-labelledby="note-title">
        <span class="svc-note-icon" aria-hidden="true">${serviceIcon(page.note.icon || 'shield')}</span>
        <div>
          <h2 id="note-title">${page.note.title}</h2>
          <p>${page.note.text}</p>
        </div>
      </section>`
    : '';

  const contact = page.contact
    ? `
      <section class="svc-contact" aria-labelledby="contact-title">
        <p class="svc-contact-eyebrow">Need a hand?</p>
        <h2 id="contact-title">${page.contact.title}</h2>
        <p class="svc-contact-text">${page.contact.text}</p>
        <div class="svc-contact-actions">
          <a class="svc-contact-btn" href="mailto:${page.contact.email}">${UI.mail}<span>${page.contact.emailLabel}</span></a>
          ${page.contact.phone ? `<a class="svc-contact-btn svc-contact-btn--ghost" href="tel:${page.contact.phone}">${UI.phone}<span>${page.contact.phoneLabel}</span></a>` : ''}
        </div>
      </section>`
    : '';

  return `
    <aside class="svc-aside" aria-label="Service details">
      <section class="svc-card svc-glance" aria-labelledby="glance-title">
        <h2 id="glance-title" class="svc-aside-title">At a glance</h2>
        <dl class="svc-glance-list">${glance}</dl>
      </section>
      ${note}
      ${contact}
      <a class="svc-btn svc-btn--portal" href="/">${UI.arrowLeft}<span>Back to all services</span></a>
    </aside>`;
}

function renderPage(page) {
  const root = document.getElementById('service-root');
  if (!root) return;

  const icon = safeIcon(page.icon);
  const theme = safeTheme(page.theme);

  document.body.dataset.theme = theme;
  document.title = `${page.name} · Mummi Service Portal`;
  const description = document.querySelector('meta[name="description"]');
  if (description) description.setAttribute('content', page.intro);

  root.innerHTML = `
    ${renderHero(page, icon)}
    <div class="svc-layout">
      <div class="svc-content">
        ${renderSystems(page.systems)}
        ${renderHighlights(page)}
        ${renderSteps(page)}
        ${renderFaqs(page)}
      </div>
      ${renderAside(page)}
    </div>`;
}

function init() {
  injectIconSprite();
  const slug = slugFromLocation();
  const page = PAGES[slug] || FALLBACK_PAGE;
  renderPage(page);
}

init();
