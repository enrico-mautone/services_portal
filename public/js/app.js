/* Mummi Service Portal — dashboard state, rendering and interactions. */

import { api, ApiError } from './api.js';
import {
  SERVICE_ICONS,
  SERVICE_THEMES,
  inferIcon,
  injectIconSprite,
  safeIcon,
  safeTheme,
  serviceIcon
} from './icons.js';

const LIMITS = { displayName: 48, address: 500 };
const CONTROL_CHARS = /[\u0000-\u001f\u007f]/;
const WHITESPACE = /\s/;
const REDUCED_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)');

/* Small UI glyphs (static markup only — never interpolated with user data). */
const UI = {
  external:
    '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M7 5h8v8M15 5l-9.5 9.5"/><path d="M12.5 11.5v2.9a1.6 1.6 0 0 1-1.6 1.6H5.2a1.6 1.6 0 0 1-1.6-1.6V8.7a1.6 1.6 0 0 1 1.6-1.6h2.9"/></svg>',
  link:
    '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M8.6 11.4a3.4 3.4 0 0 0 4.8 0l2.2-2.2a3.4 3.4 0 1 0-4.8-4.8l-1 1"/><path d="M11.4 8.6a3.4 3.4 0 0 0-4.8 0l-2.2 2.2a3.4 3.4 0 1 0 4.8 4.8l1-1"/></svg>',
  pencil:
    '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M13.4 3.9l2.7 2.7M4.2 15.8l.8-3.5L13.6 3.7a1.4 1.4 0 0 1 2 0l.7.7a1.4 1.4 0 0 1 0 2l-8.6 8.6-3.5.8z"/></svg>',
  trash:
    '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M4.5 6h11M8 3.8h4M6 6l.6 9.2A1.6 1.6 0 0 0 8.2 16.7h3.6a1.6 1.6 0 0 0 1.6-1.5L14 6M8.4 9v4.6M11.6 9v4.6"/></svg>',
  plus:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true" focusable="false"><path d="M12 5v14M5 12h14"/></svg>',
  check:
    '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M4.5 10.5l3.5 3.5 7.5-8"/></svg>',
  alert:
    '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><circle cx="10" cy="10" r="7.2"/><path d="M10 6.2v4.4M10 13.6v.1"/></svg>',
  close:
    '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true" focusable="false"><path d="M5 5l10 10M15 5L5 15"/></svg>',
  sliders:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2.2"/><circle cx="8" cy="17" r="2.2"/></svg>',
  retry:
    '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M15.8 10a5.8 5.8 0 1 1-1.7-4.1"/><path d="M15.8 3.6v3.6h-3.6"/></svg>',
  grip:
    '<svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true" focusable="false"><circle cx="7" cy="5" r="1.5"/><circle cx="13" cy="5" r="1.5"/><circle cx="7" cy="10" r="1.5"/><circle cx="13" cy="10" r="1.5"/><circle cx="7" cy="15" r="1.5"/><circle cx="13" cy="15" r="1.5"/></svg>'
};

const ERROR_ART = `
  <span class="empty-art-orbit" aria-hidden="true"></span>
  <span class="empty-art-tile" aria-hidden="true">
    <svg viewBox="0 0 48 48" fill="none" focusable="false">
      <rect x="8" y="8" width="14" height="14" rx="4.5" fill="#ffe0e5"/>
      <rect x="26" y="8" width="14" height="14" rx="4.5" fill="#dc3049"/>
      <rect x="8" y="26" width="14" height="14" rx="4.5" fill="#ffd9a8"/>
      <path d="M33 28v8M33 40v.2" stroke="#dc3049" stroke-width="3.2" stroke-linecap="round"/>
    </svg>
  </span>`;

/* ------------------------------- Element refs ------------------------------- */

const $ = (id) => document.getElementById(id);

const dom = {
  html: document.documentElement,
  status: $('portal-status'),
  statusText: $('portal-status-text'),
  configButton: $('config-button'),
  configIcon: $('config-icon'),
  configLabel: $('config-label'),
  sectionBar: $('section-bar'),
  serviceCount: $('service-count'),
  editBadge: $('edit-badge'),
  viewHint: $('view-hint'),
  editActions: $('edit-actions'),
  addButton: $('add-service-button'),
  grid: $('service-grid'),
  emptyState: $('empty-state'),
  emptyAddButton: $('empty-add-button'),

  serviceDialog: $('service-dialog'),
  serviceDialogIcon: $('service-dialog-icon'),
  serviceDialogEyebrow: $('service-dialog-eyebrow'),
  serviceDialogTitle: $('service-dialog-title'),
  serviceDialogDesc: $('service-dialog-desc'),
  serviceDialogClose: $('service-dialog-close'),
  serviceForm: $('service-form'),
  fieldName: $('field-name'),
  serviceName: $('service-name'),
  serviceNameError: $('service-name-error'),
  fieldAddress: $('field-address'),
  serviceAddress: $('service-address'),
  serviceAddressError: $('service-address-error'),
  iconPicker: $('icon-picker'),
  themePicker: $('theme-picker'),
  formError: $('service-form-error'),
  serviceDeleteButton: $('service-delete-button'),
  serviceCancelButton: $('service-cancel-button'),
  serviceSubmitButton: $('service-submit-button'),
  serviceSubmitLabel: $('service-submit-label'),

  deleteDialog: $('delete-dialog'),
  deleteServiceName: $('delete-service-name'),
  deleteError: $('delete-error'),
  deleteCancelButton: $('delete-cancel-button'),
  deleteConfirmButton: $('delete-confirm-button'),
  deleteConfirmLabel: $('delete-confirm-label'),

  toastRegion: $('toast-region'),
  reorderStatus: $('reorder-status')
};

const initialSkeletonMarkup = dom.grid.innerHTML;

/* ---------------------------------- State ---------------------------------- */

let services = [];
let editMode = false;
let loaded = false;

const dialogState = {
  mode: 'create',
  serviceId: null,
  selectedIcon: 'layers',
  selectedTheme: 'azure',
  iconTouched: false,
  submitting: false
};

let pendingDelete = null;
let deleteSubmitting = false;

const dragState = {
  pointerId: null,
  sourceId: null,
  handle: null,
  card: null,
  startX: 0,
  startY: 0,
  active: false,
  ghost: null,
  insertAt: null,
  targetCard: null,
  after: false
};
let reorderPending = false;

const closeTimers = new WeakMap();
const closeCallbacks = new WeakMap();

/* --------------------------------- Helpers --------------------------------- */

function node(tag, className) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  return element;
}

function setStaticHtml(element, markup) {
  element.innerHTML = markup;
  return element;
}

function formatAddress(address) {
  if (address.startsWith('/')) return address;
  try {
    const url = new URL(address);
    const host = url.host.replace(/^www\./i, '');
    const pathname = url.pathname === '/' ? '' : url.pathname;
    return `${host}${pathname}${url.search}${url.hash}`;
  } catch {
    return address;
  }
}

function normalizeDisplayName(raw) {
  if (typeof raw !== 'string') return { error: 'Display Name is required.' };
  const value = raw.replace(/\s+/g, ' ').trim();
  if (!value) return { error: 'Display Name is required.' };
  if (value.length > LIMITS.displayName) {
    return { error: `Keep the Display Name under ${LIMITS.displayName} characters.` };
  }
  if (CONTROL_CHARS.test(value)) return { error: 'Display Name contains characters that are not allowed.' };
  return { value };
}

function normalizeAddress(raw) {
  if (typeof raw !== 'string') return { error: 'Address is required.' };
  const value = raw.trim();
  if (!value) return { error: 'Address is required.' };
  if (value.length > LIMITS.address) return { error: `Keep the Address under ${LIMITS.address} characters.` };
  if (WHITESPACE.test(value) || CONTROL_CHARS.test(value)) return { error: 'Addresses cannot contain spaces.' };
  if (value.startsWith('//')) {
    return { error: 'Use a full https:// link or an internal path starting with a single /.' };
  }

  if (value.startsWith('/')) {
    if (value.includes('\\') || /[<>"']/.test(value)) {
      return { error: 'That internal path contains characters that are not allowed.' };
    }
    let parsed;
    try {
      parsed = new URL(value, 'https://mummi.local');
    } catch {
      return { error: 'Enter a valid internal path, such as /services/help-desk.' };
    }
    if (parsed.origin !== 'https://mummi.local') {
      return { error: 'Use a full https:// link or an internal path starting with a single /.' };
    }
    return { value };
  }

  const hasScheme = /^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(value);
  const candidate = hasScheme ? value : `https://${value}`;
  let url;
  try {
    url = new URL(candidate);
  } catch {
    return { error: 'Enter a valid web address, such as https://intranet.example.com.' };
  }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') {
    return { error: 'Only http://, https://, or internal /paths are supported.' };
  }
  if (!url.hostname) return { error: 'Enter a valid web address with a domain name.' };
  if (url.username || url.password) return { error: 'Addresses cannot include a username or password.' };
  if (url.href.length > LIMITS.address) return { error: `Keep the Address under ${LIMITS.address} characters.` };
  return { value: url.href };
}

/* --------------------------------- Status ---------------------------------- */

function setStatus(state, label, title) {
  dom.status.dataset.state = state;
  dom.statusText.textContent = label;
  dom.status.title = title;
}

/* ------------------------------- Dialog stack ------------------------------ */

function openDialog(dialog) {
  const timer = closeTimers.get(dialog);
  if (timer) {
    clearTimeout(timer);
    closeTimers.delete(dialog);
  }
  closeCallbacks.delete(dialog);
  dialog.classList.remove('is-closing');
  if (!dialog.open) dialog.showModal();
  dom.html.classList.add('modal-open');
}

function closeDialog(dialog, afterClose) {
  if (!dialog.open) {
    if (typeof afterClose === 'function') afterClose();
    return;
  }
  if (typeof afterClose === 'function') closeCallbacks.set(dialog, afterClose);
  if (dialog.classList.contains('is-closing')) return;

  const finish = () => {
    const timer = closeTimers.get(dialog);
    if (timer) clearTimeout(timer);
    closeTimers.delete(dialog);
    dialog.classList.remove('is-closing');
    if (dialog.open) dialog.close();
  };

  if (REDUCED_MOTION.matches) {
    finish();
    return;
  }

  dialog.classList.add('is-closing');
  closeTimers.set(dialog, setTimeout(finish, 180));
}

function wireDialog(dialog, canClose) {
  dialog.addEventListener('close', () => {
    const timer = closeTimers.get(dialog);
    if (timer) {
      clearTimeout(timer);
      closeTimers.delete(dialog);
    }
    dialog.classList.remove('is-closing');
    if (!document.querySelector('dialog[open]')) dom.html.classList.remove('modal-open');

    const callback = closeCallbacks.get(dialog);
    closeCallbacks.delete(dialog);
    if (typeof callback === 'function') requestAnimationFrame(callback);
  });

  dialog.addEventListener('click', (event) => {
    if (event.target !== dialog) return;
    if (canClose()) closeDialog(dialog);
  });

  dialog.addEventListener('cancel', (event) => {
    event.preventDefault();
    if (canClose()) closeDialog(dialog);
  });
}

/* ------------------------------ Card appearance ----------------------------- */

function createServiceCard(service, index, { initial = false, highlight = null } = {}) {
  const theme = safeTheme(service.theme);
  const icon = safeIcon(service.icon);
  const title = service.displayName;
  const addressText = formatAddress(service.address);

  const classes = ['service-card'];
  if (editMode) classes.push('is-editing');
  if (initial) classes.push('is-entering');
  if (highlight === 'new') classes.push('is-new');
  if (highlight === 'updated') classes.push('is-updated');

  const card = node(editMode ? 'article' : 'a', classes.join(' '));
  card.dataset.id = service.id;
  card.dataset.theme = theme;
  card.style.setProperty('--i', String(index));

  const tile = node('span', 'icon-tile');
  tile.setAttribute('aria-hidden', 'true');
  setStaticHtml(tile, serviceIcon(icon));

  const heading = node('span', 'card-title');
  heading.textContent = title;

  const address = node('span', 'card-address');
  address.setAttribute('aria-hidden', 'true');
  const addressIcon = node('span', 'card-address-icon');
  setStaticHtml(addressIcon, UI.link);
  const addressLabel = node('span', 'card-address-text');
  addressLabel.textContent = addressText;
  address.append(addressIcon, addressLabel);

  if (!editMode) {
    card.href = service.address;
    card.target = '_blank';
    card.rel = 'noopener noreferrer';
    card.setAttribute('aria-label', `Open ${title} in a new tab`);

    const top = node('span', 'card-top');
    top.setAttribute('aria-hidden', 'true');
    const indexLabel = node('span', 'card-index');
    indexLabel.textContent = String(index + 1).padStart(2, '0');
    const openChip = node('span', 'open-chip');
    setStaticHtml(openChip, UI.external);
    top.append(indexLabel, openChip);

    card.append(top, tile, heading, address);
    return card;
  }

  const deleteButton = node('button', 'card-delete');
  deleteButton.type = 'button';
  deleteButton.dataset.action = 'delete';
  deleteButton.dataset.id = service.id;
  deleteButton.setAttribute('aria-label', `Delete ${title}`);
  deleteButton.title = `Delete ${title}`;
  setStaticHtml(deleteButton, UI.trash);

  const editButton = node('button', 'card-edit-main');
  editButton.type = 'button';
  editButton.dataset.action = 'edit';
  editButton.dataset.id = service.id;
  editButton.setAttribute('aria-label', `Edit ${title}`);

  const editChip = node('span', 'edit-chip');
  editChip.setAttribute('aria-hidden', 'true');
  setStaticHtml(editChip, `${UI.pencil}<span>Edit</span>`);

  const editHint = node('span', 'card-edit-hint');
  editHint.setAttribute('aria-hidden', 'true');
  setStaticHtml(editHint, `${UI.pencil}<span>Click to edit</span>`);

  const dragButton = node('button', 'card-drag');
  dragButton.type = 'button';
  dragButton.dataset.id = service.id;
  dragButton.setAttribute('aria-label', `Reorder ${title}. Drag, or use arrow keys to move this card.`);
  dragButton.title = 'Drag to reorder (arrow keys also work)';
  setStaticHtml(dragButton, UI.grip);

  editButton.append(editChip, tile, heading, address, editHint);
  card.append(deleteButton, dragButton, editButton);
  return card;
}

function createAddCard() {
  const button = node('button', 'add-card');
  button.type = 'button';
  button.id = 'add-card';
  button.dataset.action = 'add';
  button.setAttribute('aria-label', 'Add a new service');

  const plus = node('span', 'add-card-plus');
  plus.setAttribute('aria-hidden', 'true');
  setStaticHtml(plus, UI.plus);

  const title = node('span', 'add-card-title');
  title.textContent = 'Add a service';

  const sub = node('span', 'add-card-sub');
  sub.textContent = 'Create a new card for your portal.';

  button.append(plus, title, sub);
  return button;
}

function createLoadErrorCard() {
  const card = node('div', 'empty-state grid-error');
  card.setAttribute('role', 'alert');

  const art = node('div', 'empty-art');
  art.setAttribute('aria-hidden', 'true');
  setStaticHtml(art, ERROR_ART);

  const title = node('h3');
  title.textContent = 'We couldn’t load your services';

  const copy = node('p');
  copy.textContent = 'The local service catalog didn’t answer. Make sure the server is running, then try again.';

  const retry = node('button', 'btn btn-primary');
  retry.type = 'button';
  retry.dataset.action = 'retry';
  setStaticHtml(retry, `${UI.retry}<span>Try again</span>`);

  card.append(art, title, copy, retry);
  return card;
}

/* ------------------------------- Mode + grid ------------------------------- */

function syncEditModeUi() {
  dom.sectionBar.dataset.mode = editMode ? 'edit' : 'view';
  dom.configButton.setAttribute('aria-pressed', String(editMode));
  dom.configLabel.textContent = editMode ? 'Done' : 'Configure';
  setStaticHtml(dom.configIcon, editMode ? UI.check : UI.sliders);
  dom.editBadge.hidden = !editMode;
  dom.viewHint.hidden = editMode;
  dom.editActions.hidden = !editMode;
}

function renderGrid({ initial = false, highlightId = null, highlightType = null } = {}) {
  syncEditModeUi();
  dom.serviceCount.textContent = `${services.length} ${services.length === 1 ? 'service' : 'services'}`;

  if (services.length === 0 && !editMode) {
    dom.grid.replaceChildren();
    dom.grid.hidden = true;
    dom.grid.setAttribute('aria-busy', 'false');
    dom.emptyState.hidden = false;
    return;
  }

  dom.emptyState.hidden = true;
  dom.grid.hidden = false;
  const fragment = document.createDocumentFragment();

  services.forEach((service, index) => {
    const highlight = service.id === highlightId ? highlightType : null;
    fragment.append(createServiceCard(service, index, { initial, highlight }));
  });

  if (editMode) fragment.append(createAddCard());

  dom.grid.replaceChildren(fragment);
  dom.grid.setAttribute('aria-busy', 'false');
}

function showSkeleton() {
  dom.emptyState.hidden = true;
  dom.grid.hidden = false;
  dom.grid.setAttribute('aria-busy', 'true');
  dom.grid.innerHTML = initialSkeletonMarkup;
  dom.serviceCount.textContent = '—';
}

function setEditMode(next) {
  if (editMode === next) return;
  editMode = next;
  renderGrid();
}

function focusCardAction(id, action) {
  const target = Array.from(dom.grid.querySelectorAll(`[data-action="${action}"]`)).find(
    (element) => element.dataset.id === id
  );
  if (target) target.focus();
  else if (editMode) dom.addButton.focus();
  else dom.configButton.focus();
}

/* --------------------------------- Loading --------------------------------- */

async function loadServices() {
  setStatus('connecting', 'Connecting…', 'Connecting to the local service catalog');
  dom.configButton.disabled = true;
  showSkeleton();

  try {
    const list = await api.listServices();
    services = list;
    loaded = true;
    editMode = false;
    setStatus('online', 'Catalog online', 'Connected to the local SQLite service catalog');
    dom.configButton.disabled = false;
    renderGrid({ initial: true });
  } catch (error) {
    services = [];
    loaded = false;
    editMode = false;
    syncEditModeUi();
    setStatus('offline', 'Catalog offline', 'The local service catalog could not be reached');
    dom.grid.hidden = false;
    dom.grid.setAttribute('aria-busy', 'false');
    dom.emptyState.hidden = true;
    dom.serviceCount.textContent = '—';
    dom.grid.replaceChildren(createLoadErrorCard());
    if (!(error instanceof ApiError)) console.error(error);
  }
}

/* --------------------------- Service add/edit form -------------------------- */

function selectIcon(iconId, { focus = false } = {}) {
  const next = safeIcon(iconId);
  dialogState.selectedIcon = next;
  dom.serviceDialog.dataset.icon = next;
  setStaticHtml(dom.serviceDialogIcon, serviceIcon(next));

  for (const option of dom.iconPicker.querySelectorAll('.icon-option')) {
    const checked = option.dataset.icon === next;
    option.setAttribute('aria-checked', String(checked));
    option.tabIndex = checked ? 0 : -1;
    if (checked && focus) option.focus();
  }
}

function selectTheme(themeId, { focus = false } = {}) {
  const next = safeTheme(themeId);
  dialogState.selectedTheme = next;
  dom.serviceDialog.dataset.theme = next;

  for (const option of dom.themePicker.querySelectorAll('.theme-option')) {
    const checked = option.dataset.themeOption === next;
    option.setAttribute('aria-checked', String(checked));
    option.tabIndex = checked ? 0 : -1;
    if (checked && focus) option.focus();
  }
}

function buildPickers() {
  const iconFragment = document.createDocumentFragment();
  for (const icon of SERVICE_ICONS) {
    const option = node('button', 'icon-option');
    option.type = 'button';
    option.setAttribute('role', 'radio');
    option.setAttribute('aria-checked', 'false');
    option.setAttribute('aria-label', icon.label);
    option.title = icon.label;
    option.dataset.icon = icon.id;
    option.tabIndex = -1;
    setStaticHtml(option, serviceIcon(icon.id));
    iconFragment.append(option);
  }
  dom.iconPicker.replaceChildren(iconFragment);

  const themeFragment = document.createDocumentFragment();
  for (const theme of SERVICE_THEMES) {
    const option = node('button', 'theme-option');
    option.type = 'button';
    option.setAttribute('role', 'radio');
    option.setAttribute('aria-checked', 'false');
    option.setAttribute('aria-label', theme.label);
    option.title = theme.label;
    option.dataset.theme = theme.id;
    option.dataset.themeOption = theme.id;
    option.tabIndex = -1;

    const dot = node('span', 'theme-dot');
    dot.setAttribute('aria-hidden', 'true');
    setStaticHtml(dot, UI.check);
    option.append(dot);
    themeFragment.append(option);
  }
  dom.themePicker.replaceChildren(themeFragment);
}

function bindRadioGroup(container, selector, dataKey, onSelect) {
  container.addEventListener('click', (event) => {
    const option = event.target.closest(selector);
    if (!option || !container.contains(option)) return;
    onSelect(option.dataset[dataKey], { keyboard: false });
  });

  container.addEventListener('keydown', (event) => {
    const options = Array.from(container.querySelectorAll(selector));
    const currentIndex = options.indexOf(document.activeElement);
    if (currentIndex === -1) return;

    let nextIndex = null;
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') nextIndex = (currentIndex + 1) % options.length;
    else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') nextIndex = (currentIndex - 1 + options.length) % options.length;
    else if (event.key === 'Home') nextIndex = 0;
    else if (event.key === 'End') nextIndex = options.length - 1;
    if (nextIndex === null) return;

    event.preventDefault();
    onSelect(options[nextIndex].dataset[dataKey], { keyboard: true });
  });
}

function setFieldError(field, input, errorElement, message) {
  const hasError = Boolean(message);
  field.classList.toggle('has-error', hasError);
  errorElement.hidden = !hasError;
  errorElement.textContent = message || '';
  if (hasError) input.setAttribute('aria-invalid', 'true');
  else input.removeAttribute('aria-invalid');
}

function clearNameError() {
  setFieldError(dom.fieldName, dom.serviceName, dom.serviceNameError, '');
}

function clearAddressError() {
  setFieldError(dom.fieldAddress, dom.serviceAddress, dom.serviceAddressError, '');
}

function hideFormError() {
  dom.formError.hidden = true;
  dom.formError.textContent = '';
}

function showFormError(message) {
  dom.formError.textContent = message;
  dom.formError.hidden = false;
}

function setServiceSubmitting(loading, submitLabel) {
  dialogState.submitting = loading;
  dom.serviceSubmitButton.classList.toggle('is-loading', loading);
  dom.serviceSubmitButton.disabled = loading;
  dom.serviceSubmitButton.setAttribute('aria-busy', String(loading));
  dom.serviceCancelButton.disabled = loading;
  dom.serviceDialogClose.disabled = loading;
  dom.serviceDeleteButton.disabled = loading;
  if (submitLabel) dom.serviceSubmitLabel.textContent = submitLabel;
}

function openServiceDialog(service = null) {
  const isEdit = Boolean(service);
  dialogState.mode = isEdit ? 'edit' : 'create';
  dialogState.serviceId = isEdit ? service.id : null;
  dialogState.iconTouched = isEdit;

  dom.serviceForm.reset();
  clearNameError();
  clearAddressError();
  hideFormError();

  dom.serviceDialog.dataset.mode = dialogState.mode;
  dom.serviceDialogEyebrow.textContent = isEdit ? 'Edit service' : 'New service';
  dom.serviceDialogTitle.textContent = isEdit ? 'Update this service' : 'Add a service';
  dom.serviceDialogDesc.textContent = isEdit
    ? 'Adjust the name, address, or look of this card. Changes appear right away.'
    : 'Give your card a name and the address it should open in a new tab.';

  dom.serviceName.value = isEdit ? service.displayName : '';
  dom.serviceAddress.value = isEdit ? service.address : '';
  dom.serviceDeleteButton.hidden = !isEdit;

  selectTheme(isEdit ? service.theme : 'azure');
  selectIcon(isEdit ? service.icon : inferIcon(''));
  setServiceSubmitting(false, isEdit ? 'Save changes' : 'Add service');

  openDialog(dom.serviceDialog);
  requestAnimationFrame(() => {
    if (!dom.serviceDialog.open) return;
    dom.serviceName.focus();
    if (isEdit) dom.serviceName.select();
  });
}

function startCreateService() {
  if (!loaded) return;
  if (!editMode) {
    editMode = true;
    renderGrid();
  }
  openServiceDialog();
}

function handleServiceSaveError(error) {
  const status = error instanceof ApiError ? error.status : 0;
  const fields = error instanceof ApiError && error.fields ? error.fields : {};

  if (status === 409) {
    setFieldError(
      dom.fieldName,
      dom.serviceName,
      dom.serviceNameError,
      fields.displayName || 'That Display Name is already in use. Choose a different one.'
    );
    dom.serviceName.focus();
    dom.serviceName.select();
    return;
  }

  if (status === 422) {
    let firstInvalid = null;
    if (fields.displayName) {
      setFieldError(dom.fieldName, dom.serviceName, dom.serviceNameError, fields.displayName);
      firstInvalid = firstInvalid || dom.serviceName;
    }
    if (fields.address) {
      setFieldError(dom.fieldAddress, dom.serviceAddress, dom.serviceAddressError, fields.address);
      firstInvalid = firstInvalid || dom.serviceAddress;
    }
    if (fields.icon || fields.theme || fields._form) {
      showFormError(fields.icon || fields.theme || fields._form);
    }
    if (firstInvalid) {
      firstInvalid.focus();
      return;
    }
  }

  showFormError(
    (error instanceof ApiError && error.message) ||
      'We couldn’t save this service right now. Please try again.'
  );
}

async function handleServiceSubmit(event) {
  event.preventDefault();
  if (dialogState.submitting || !loaded) return;

  hideFormError();
  const nameResult = normalizeDisplayName(dom.serviceName.value);
  const addressResult = normalizeAddress(dom.serviceAddress.value);

  setFieldError(dom.fieldName, dom.serviceName, dom.serviceNameError, nameResult.error || '');
  setFieldError(dom.fieldAddress, dom.serviceAddress, dom.serviceAddressError, addressResult.error || '');

  if (nameResult.error || addressResult.error) {
    if (nameResult.error) dom.serviceName.focus();
    else dom.serviceAddress.focus();
    return;
  }

  const mode = dialogState.mode;
  const serviceId = dialogState.serviceId;
  const savedLabel = mode === 'edit' ? 'Save changes' : 'Add service';
  const payload = {
    displayName: nameResult.value,
    address: addressResult.value,
    icon: safeIcon(dialogState.selectedIcon),
    theme: safeTheme(dialogState.selectedTheme)
  };

  setServiceSubmitting(true, savedLabel);

  try {
    let saved;
    if (mode === 'edit') {
      saved = await api.updateService(serviceId, payload);
      services = services.map((service) => (service.id === saved.id ? saved : service));
    } else {
      saved = await api.createService(payload);
      services = [...services, saved];
    }

    setServiceSubmitting(false, savedLabel);
    renderGrid({
      highlightId: saved.id,
      highlightType: mode === 'edit' ? 'updated' : 'new'
    });
    showToast(
      mode === 'edit'
        ? `Updated “${saved.displayName}”.`
        : `Added “${saved.displayName}” to your portal.`,
      'success'
    );
    closeDialog(dom.serviceDialog, () => focusCardAction(saved.id, 'edit'));
  } catch (error) {
    setServiceSubmitting(false, savedLabel);
    handleServiceSaveError(error);
  }
}

/* --------------------------------- Delete ---------------------------------- */

function setDeleteSubmitting(loading) {
  deleteSubmitting = loading;
  dom.deleteConfirmButton.classList.toggle('is-loading', loading);
  dom.deleteConfirmButton.disabled = loading;
  dom.deleteCancelButton.disabled = loading;
  dom.deleteConfirmLabel.textContent = loading ? 'Deleting…' : 'Delete service';
}

function resetDeleteDialog() {
  setDeleteSubmitting(false);
  dom.deleteError.hidden = true;
  dom.deleteError.textContent = '';
}

function requestDelete(service) {
  pendingDelete = service;
  resetDeleteDialog();
  dom.deleteServiceName.textContent = `“${service.displayName}”`;
  openDialog(dom.deleteDialog);
  requestAnimationFrame(() => {
    if (dom.deleteDialog.open) dom.deleteCancelButton.focus();
  });
}

function focusAfterDelete() {
  if (editMode) dom.addButton.focus();
  else if (services.length === 0) dom.emptyAddButton.focus();
  else dom.configButton.focus();
}

async function handleDeleteConfirm() {
  if (deleteSubmitting || !pendingDelete) return;
  const target = pendingDelete;

  setDeleteSubmitting(true);
  try {
    await api.deleteService(target.id);
    services = services.filter((service) => service.id !== target.id);
    pendingDelete = null;
    setDeleteSubmitting(false);
    dom.deleteError.hidden = true;
    renderGrid();
    showToast(`Deleted “${target.displayName}”.`, 'success');
    closeDialog(dom.deleteDialog, focusAfterDelete);
  } catch (error) {
    setDeleteSubmitting(false);
    dom.deleteError.textContent =
      (error instanceof ApiError && error.message) || 'We couldn’t delete this service. Please try again.';
    dom.deleteError.hidden = false;
    dom.deleteConfirmButton.focus();
  }
}

/* -------------------------------- Reordering -------------------------------- */

function clearDropIndicators() {
  for (const card of dom.grid.querySelectorAll('.service-card')) {
    card.classList.remove('drop-before', 'drop-after');
  }
}

function findDropPosition(x, y, sourceId) {
  const others = Array.from(dom.grid.querySelectorAll(':scope > .service-card')).filter(
    (card) => card.dataset.id !== sourceId
  );
  if (others.length === 0) return null;

  let nearest = null;
  let bestDistance = Infinity;
  for (const card of others) {
    const rect = card.getBoundingClientRect();
    const dx = Math.max(rect.left - x, 0, x - rect.right);
    const dy = Math.max(rect.top - y, 0, y - rect.bottom);
    const distance = Math.hypot(dx, dy);
    if (distance < bestDistance) {
      bestDistance = distance;
      nearest = { card, rect };
    }
  }
  if (!nearest) return null;

  const { card, rect } = nearest;
  const after = y > rect.bottom ? true : y < rect.top ? false : x >= rect.left + rect.width / 2;
  const from = services.findIndex((service) => service.id === sourceId);
  const targetIndex = services.findIndex((service) => service.id === card.dataset.id);
  if (from === -1 || targetIndex === -1) return null;

  let insertAt = targetIndex + (after ? 1 : 0);
  if (from < insertAt) insertAt -= 1;
  return { card, after, insertAt };
}

function announceReorder(service, index) {
  if (dom.reorderStatus) {
    dom.reorderStatus.textContent = `Moved ${service.displayName} to position ${index + 1} of ${services.length}.`;
  }
}

async function commitReorder(insertAt, id, { focus = false } = {}) {
  if (reorderPending || insertAt === null) return;
  const from = services.findIndex((service) => service.id === id);
  if (from === -1 || insertAt < 0 || insertAt >= services.length || insertAt === from) return;

  const previous = services;
  const next = [...services];
  const [moved] = next.splice(from, 1);
  next.splice(insertAt, 0, moved);

  services = next;
  reorderPending = true;
  dom.grid.classList.add('is-reordering');
  renderGrid();
  announceReorder(moved, insertAt);

  try {
    await api.reorderServices(services.map((service) => service.id));
  } catch (error) {
    services = previous;
    renderGrid();
    showToast(
      (error instanceof ApiError && error.message) || 'We couldn’t save the new card order. Please try again.',
      'error'
    );
  } finally {
    reorderPending = false;
    dom.grid.classList.remove('is-reordering');
    if (focus) {
      const handle = Array.from(dom.grid.querySelectorAll('.card-drag')).find((node) => node.dataset.id === id);
      if (handle) handle.focus();
    }
  }
}

function cleanupDragListeners() {
  const handle = dragState.handle;
  if (!handle) return;
  handle.removeEventListener('pointermove', handlePointerMove);
  handle.removeEventListener('pointerup', handlePointerUp);
  handle.removeEventListener('pointercancel', handlePointerCancel);
  window.removeEventListener('keydown', handleDragEscape, true);
  if (dragState.pointerId !== null && handle.hasPointerCapture?.(dragState.pointerId)) {
    try {
      handle.releasePointerCapture(dragState.pointerId);
    } catch {
      // Capture may already have been released by the browser.
    }
  }
}

function activateDrag() {
  dragState.active = true;
  const rect = dragState.card.getBoundingClientRect();
  const ghost = dragState.card.cloneNode(true);
  ghost.classList.add('drag-ghost');
  ghost.classList.remove('is-dragging', 'is-new', 'is-updated', 'is-entering');
  ghost.setAttribute('aria-hidden', 'true');
  ghost.querySelectorAll('button').forEach((button) => {
    button.tabIndex = -1;
  });
  ghost.style.width = `${rect.width}px`;
  ghost.style.height = `${rect.height}px`;
  ghost.style.left = `${rect.left}px`;
  ghost.style.top = `${rect.top}px`;
  document.body.append(ghost);

  dragState.ghost = ghost;
  dragState.card.classList.add('is-dragging');
  document.body.classList.add('is-reordering-cards');
}

function handlePointerMove(event) {
  if (event.pointerId !== dragState.pointerId) return;
  const dx = event.clientX - dragState.startX;
  const dy = event.clientY - dragState.startY;
  if (!dragState.active) {
    if (Math.hypot(dx, dy) < 6) return;
    activateDrag();
  }

  dragState.ghost.style.transform = `translate3d(${dx}px, ${dy}px, 0) scale(1.03)`;
  clearDropIndicators();
  const drop = findDropPosition(event.clientX, event.clientY, dragState.sourceId);
  if (drop) {
    dragState.insertAt = drop.insertAt;
    dragState.targetCard = drop.card;
    dragState.after = drop.after;
    drop.card.classList.add(drop.after ? 'drop-after' : 'drop-before');
  } else {
    dragState.insertAt = null;
    dragState.targetCard = null;
    dragState.after = false;
  }
}

function handlePointerUp(event) {
  if (event.pointerId !== dragState.pointerId) return;
  finishDrag(false);
}

function handlePointerCancel(event) {
  if (event.pointerId !== dragState.pointerId) return;
  finishDrag(true);
}

function handleDragEscape(event) {
  if (event.key !== 'Escape') return;
  event.preventDefault();
  event.stopPropagation();
  finishDrag(true);
}

function finishDrag(cancelled) {
  const { insertAt, sourceId, active, ghost, card } = dragState;
  cleanupDragListeners();
  clearDropIndicators();
  if (ghost) ghost.remove();
  if (card) card.classList.remove('is-dragging');
  document.body.classList.remove('is-reordering-cards');

  dragState.pointerId = null;
  dragState.sourceId = null;
  dragState.handle = null;
  dragState.card = null;
  dragState.active = false;
  dragState.ghost = null;
  dragState.insertAt = null;
  dragState.targetCard = null;
  dragState.after = false;

  if (!cancelled && active && insertAt !== null) commitReorder(insertAt, sourceId);
}

function startPointerDrag(event) {
  const handle = event.target.closest('.card-drag');
  if (!handle || !dom.grid.contains(handle)) return;
  if (event.pointerType === 'mouse' && event.button !== 0) return;
  if (reorderPending || dragState.pointerId !== null || !loaded || !editMode) return;

  const card = handle.closest('.service-card');
  if (!card) return;

  dragState.pointerId = event.pointerId;
  dragState.sourceId = card.dataset.id;
  dragState.handle = handle;
  dragState.card = card;
  dragState.startX = event.clientX;
  dragState.startY = event.clientY;
  dragState.active = false;
  dragState.ghost = null;
  dragState.insertAt = null;
  dragState.targetCard = null;
  dragState.after = false;

  handle.addEventListener('pointermove', handlePointerMove);
  handle.addEventListener('pointerup', handlePointerUp);
  handle.addEventListener('pointercancel', handlePointerCancel);
  window.addEventListener('keydown', handleDragEscape, true);
  try {
    handle.setPointerCapture(event.pointerId);
  } catch {
    // Pointer capture is an enhancement; dragging still works without it.
  }
}

function handleDragKeydown(event) {
  const handle = event.target.closest('.card-drag');
  if (!handle || !dom.grid.contains(handle)) return;
  const id = handle.dataset.id;
  const from = services.findIndex((service) => service.id === id);
  if (from === -1 || reorderPending) return;

  let insertAt = null;
  if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') insertAt = from - 1;
  else if (event.key === 'ArrowRight' || event.key === 'ArrowDown') insertAt = from + 1;
  else if (event.key === 'Home') insertAt = 0;
  else if (event.key === 'End') insertAt = services.length - 1;
  if (insertAt === null || insertAt < 0 || insertAt >= services.length) return;

  event.preventDefault();
  commitReorder(insertAt, id, { focus: true });
}

/* ---------------------------------- Toasts --------------------------------- */

function showToast(message, tone = 'success') {
  const toast = node('div', `toast toast--${tone}`);
  if (tone === 'error') toast.setAttribute('role', 'alert');

  const icon = node('span', 'toast-icon');
  icon.setAttribute('aria-hidden', 'true');
  setStaticHtml(icon, tone === 'error' ? UI.alert : UI.check);

  const copy = node('span', 'toast-message');
  copy.textContent = message;

  const close = node('button', 'toast-close');
  close.type = 'button';
  close.setAttribute('aria-label', 'Dismiss notification');
  setStaticHtml(close, UI.close);

  toast.append(icon, copy, close);
  dom.toastRegion.append(toast);

  while (dom.toastRegion.children.length > 3) dom.toastRegion.firstElementChild.remove();

  let removed = false;
  let timer;
  const dismiss = () => {
    if (removed) return;
    removed = true;
    clearTimeout(timer);
    toast.classList.add('is-leaving');
    setTimeout(() => toast.remove(), REDUCED_MOTION.matches ? 0 : 240);
  };

  timer = setTimeout(dismiss, tone === 'error' ? 6500 : 4600);
  close.addEventListener('click', dismiss);
  return toast;
}

/* --------------------------------- Events ---------------------------------- */

function bindEvents() {
  dom.configButton.addEventListener('click', () => {
    if (dom.configButton.disabled) return;
    setEditMode(!editMode);
  });

  dom.addButton.addEventListener('click', startCreateService);
  dom.emptyAddButton.addEventListener('click', startCreateService);

  dom.grid.addEventListener('pointerdown', startPointerDrag);
  dom.grid.addEventListener('keydown', handleDragKeydown);

  dom.grid.addEventListener('click', (event) => {
    const trigger = event.target.closest('[data-action]');
    if (!trigger || !dom.grid.contains(trigger)) return;

    const action = trigger.dataset.action;
    if (action === 'add') {
      startCreateService();
      return;
    }
    if (action === 'retry') {
      loadServices();
      return;
    }

    const service = services.find((item) => item.id === trigger.dataset.id);
    if (!service) return;

    if (action === 'edit') openServiceDialog(service);
    else if (action === 'delete') requestDelete(service);
  });

  /* Service dialog */
  wireDialog(dom.serviceDialog, () => !dialogState.submitting);
  wireDialog(dom.deleteDialog, () => !deleteSubmitting);

  dom.serviceDialogClose.addEventListener('click', () => {
    if (!dialogState.submitting) closeDialog(dom.serviceDialog);
  });
  dom.serviceCancelButton.addEventListener('click', () => {
    if (!dialogState.submitting) closeDialog(dom.serviceDialog);
  });
  dom.serviceDeleteButton.addEventListener('click', () => {
    if (dialogState.submitting || dialogState.mode !== 'edit') return;
    const service = services.find((item) => item.id === dialogState.serviceId);
    if (!service) {
      closeDialog(dom.serviceDialog);
      return;
    }
    closeDialog(dom.serviceDialog, () => requestDelete(service));
  });

  dom.serviceName.addEventListener('input', () => {
    clearNameError();
    hideFormError();
    if (dialogState.mode === 'create' && !dialogState.iconTouched) {
      const inferred = inferIcon(dom.serviceName.value);
      if (inferred !== dialogState.selectedIcon) selectIcon(inferred);
    }
  });
  dom.serviceAddress.addEventListener('input', () => {
    clearAddressError();
    hideFormError();
  });
  dom.serviceForm.addEventListener('submit', handleServiceSubmit);

  bindRadioGroup(dom.iconPicker, '.icon-option', 'icon', (iconId) => {
    dialogState.iconTouched = true;
    selectIcon(iconId, { focus: true });
  });
  bindRadioGroup(dom.themePicker, '.theme-option', 'themeOption', (themeId) => {
    selectTheme(themeId, { focus: true });
  });

  /* Delete dialog */
  dom.deleteCancelButton.addEventListener('click', () => {
    if (!deleteSubmitting) closeDialog(dom.deleteDialog);
  });
  dom.deleteConfirmButton.addEventListener('click', handleDeleteConfirm);
  dom.deleteDialog.addEventListener('close', () => {
    if (!deleteSubmitting) pendingDelete = null;
  });
}

/* ---------------------------------- Boot ----------------------------------- */

function init() {
  injectIconSprite();
  buildPickers();
  bindEvents();
  loadServices();
}

init();
