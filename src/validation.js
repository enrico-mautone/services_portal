/* Server-side normalization and validation for service payloads. */

import { ICONS, LIMITS, THEMES, inferIcon } from './catalog.js';

const CONTROL_CHARS = /[\u0000-\u001f\u007f]/;
const WHITESPACE = /\s/;

function hasOwn(object, key) {
  return Object.prototype.hasOwnProperty.call(object, key) && object[key] !== undefined;
}

export function normalizeDisplayName(raw) {
  if (typeof raw !== 'string') return { error: 'Display Name is required.' };
  const value = raw.replace(/\s+/g, ' ').trim();
  if (!value) return { error: 'Display Name is required.' };
  if (value.length > LIMITS.displayName) {
    return { error: `Keep the Display Name under ${LIMITS.displayName} characters.` };
  }
  if (CONTROL_CHARS.test(value)) return { error: 'Display Name contains characters that are not allowed.' };
  return { value };
}

export function normalizeAddress(raw) {
  if (typeof raw !== 'string') return { error: 'Address is required.' };
  const value = raw.trim();
  if (!value) return { error: 'Address is required.' };
  if (value.length > LIMITS.address) return { error: `Keep the Address under ${LIMITS.address} characters.` };
  if (WHITESPACE.test(value) || CONTROL_CHARS.test(value)) {
    return { error: 'Addresses cannot contain spaces.' };
  }
  if (value.startsWith('//')) return { error: 'Use a full https:// link or an internal path starting with a single /.' };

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
    if (value.length > LIMITS.address) return { error: `Keep the Address under ${LIMITS.address} characters.` };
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

/**
 * Validate and normalize a service payload.
 *
 * @param {unknown} input Raw request body.
 * @param {{ existing?: object | null, requireCore?: boolean }} options
 *   - `existing`: fall back to these values for missing fields (PATCH).
 *   - `requireCore`: Display Name and Address must be present in the payload (POST / PUT).
 */
export function validateServiceInput(input, { existing = null, requireCore = true } = {}) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    return { ok: false, value: null, errors: { _form: 'Send the service details as a JSON object.' } };
  }

  const errors = {};
  const value = {};

  const hasName = hasOwn(input, 'displayName');
  const hasAddress = hasOwn(input, 'address');

  if (requireCore && !hasName) {
    errors.displayName = 'Display Name is required.';
  } else {
    const rawName = hasName ? input.displayName : existing?.displayName;
    const result = normalizeDisplayName(rawName);
    if (result.error) errors.displayName = result.error;
    else value.displayName = result.value;
  }

  if (requireCore && !hasAddress) {
    errors.address = 'Address is required.';
  } else {
    const rawAddress = hasAddress ? input.address : existing?.address;
    const result = normalizeAddress(rawAddress);
    if (result.error) errors.address = result.error;
    else value.address = result.value;
  }

  // Icon and accent are optional. When omitted they fall back to the existing value
  // (edit), an icon inferred from the Display Name (new), and the azure theme.
  if (hasOwn(input, 'icon')) {
    if (typeof input.icon !== 'string' || !ICONS.includes(input.icon)) {
      errors.icon = 'Choose one of the available card icons.';
    } else {
      value.icon = input.icon;
    }
  } else if (existing?.icon) {
    value.icon = existing.icon;
  } else {
    value.icon = inferIcon(value.displayName || '');
  }

  if (hasOwn(input, 'theme')) {
    if (typeof input.theme !== 'string' || !THEMES.includes(input.theme)) {
      errors.theme = 'Choose one of the available accent colors.';
    } else {
      value.theme = input.theme;
    }
  } else if (existing?.theme) {
    value.theme = existing.theme;
  } else {
    value.theme = 'azure';
  }

  const ok = Object.keys(errors).length === 0;
  return { ok, value: ok ? value : null, errors };
}

/** Validate a full list of service IDs for PUT /api/services/order. */
export function validateReorderInput(input, existingIds) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    return { ok: false, value: null, errors: { _form: 'Send the service order as a JSON object.' } };
  }

  const order = input.order;
  if (!Array.isArray(order) || !order.every((id) => typeof id === 'string' && id.length > 0)) {
    return { ok: false, value: null, errors: { order: 'Send an array of service IDs.' } };
  }

  const known = new Set(existingIds);
  if (order.length !== known.size || new Set(order).size !== order.length || order.some((id) => !known.has(id))) {
    return { ok: false, value: null, errors: { order: 'The order must include every service exactly once.' } };
  }

  return { ok: true, value: order, errors: {} };
}
