/* API, persistence and static-route tests for Mummi Service Portal. */

import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { DatabaseSync } from 'node:sqlite';
import { createApp } from '../src/app.js';

const DEMO_SERVICES = [
  { id: 'svc-help-desk', displayName: 'IT Help Desk', address: '/services/it-help-desk', icon: 'headset', theme: 'azure' },
  { id: 'svc-password-access', displayName: 'Password & Access', address: '/services/password-access', icon: 'key', theme: 'amber' },
  { id: 'svc-network-systems', displayName: 'Network & Systems', address: '/services/network-status', icon: 'pulse', theme: 'emerald' }
];

async function startTestApp(options = {}) {
  const instance = createApp({ dbPath: ':memory:', ...options });
  const server = await new Promise((resolve, reject) => {
    const listening = instance.app.listen(0, '127.0.0.1', () => resolve(listening));
    listening.on('error', reject);
  });
  const base = `http://127.0.0.1:${server.address().port}`;

  return {
    base,
    instance,
    async close() {
      await new Promise((resolve) => {
        server.close(resolve);
        server.closeAllConnections?.();
      });
      instance.close();
    }
  };
}

async function withApp(fn, options = {}) {
  const ctx = await startTestApp(options);
  try {
    await fn(ctx);
  } finally {
    await ctx.close();
  }
}

async function request(base, route, { method = 'GET', body, rawBody, headers = {} } = {}) {
  const finalHeaders = { Accept: 'application/json', ...headers };
  const init = { method, headers: finalHeaders };

  if (rawBody !== undefined) {
    init.body = rawBody;
  } else if (body !== undefined) {
    if (!Object.keys(finalHeaders).some((key) => key.toLowerCase() === 'content-type')) {
      finalHeaders['Content-Type'] = 'application/json';
    }
    init.body = JSON.stringify(body);
  }

  const response = await fetch(base + route, init);
  const text = await response.text();
  let json = null;
  if (text) {
    try {
      json = JSON.parse(text);
    } catch {
      json = null;
    }
  }
  return { response, status: response.status, headers: response.headers, json, text };
}

const serviceRoute = (id) => `/api/services/${encodeURIComponent(id)}`;

/* -------------------------------------------------------------------------- */

test('health endpoint reports SQLite storage and the seeded service count', async () => {
  await withApp(async ({ base }) => {
    const { status, headers, json } = await request(base, '/api/health');
    assert.equal(status, 200);
    assert.equal(headers.get('cache-control'), 'no-store');
    assert.equal(json.status, 'ok');
    assert.equal(json.database, 'connected');
    assert.equal(json.storage, 'sqlite');
    assert.equal(json.serviceCount, 3);
    assert.ok(Number.isInteger(json.uptimeSeconds) && json.uptimeSeconds >= 0);
    assert.ok(!Number.isNaN(Date.parse(json.timestamp)));
  });
});

test('GET /api/services returns the three demo services in order with complete fields', async () => {
  await withApp(async ({ base }) => {
    const { status, headers, json } = await request(base, '/api/services');
    assert.equal(status, 200);
    assert.equal(headers.get('cache-control'), 'no-store');
    assert.equal(json.count, 3);
    assert.equal(json.services.length, 3);
    assert.deepEqual(
      json.services.map(({ id, displayName, address, icon, theme }) => ({ id, displayName, address, icon, theme })),
      DEMO_SERVICES
    );
    for (const service of json.services) {
      assert.equal(typeof service.createdAt, 'string');
      assert.equal(typeof service.updatedAt, 'string');
      assert.ok(!Number.isNaN(Date.parse(service.createdAt)));
      assert.equal(service.createdAt, service.updatedAt);
    }
  });
});

test('GET /api/services/:id finds a service and 404s for an unknown id', async () => {
  await withApp(async ({ base }) => {
    const found = await request(base, serviceRoute('svc-network-systems'));
    assert.equal(found.status, 200);
    assert.equal(found.json.service.displayName, 'Network & Systems');
    assert.equal(found.json.service.address, '/services/network-status');

    const missing = await request(base, serviceRoute('nope'));
    assert.equal(missing.status, 404);
    assert.equal(missing.json.error.code, 'NOT_FOUND');
    assert.equal(missing.json.error.message, 'Service not found.');
  });
});

test('POST /api/services creates a service, normalizes input, infers an icon and sets Location', async () => {
  await withApp(async ({ base }) => {
    const created = await request(base, '/api/services', {
      method: 'POST',
      body: { displayName: '  Finance   &   Billing  ', address: 'intranet.example.com/help?team=finance#start' }
    });

    assert.equal(created.status, 201);
    assert.equal(created.headers.get('location'), serviceRoute(created.json.service.id));
    const service = created.json.service;
    assert.equal(service.displayName, 'Finance & Billing');
    assert.equal(service.address, 'https://intranet.example.com/help?team=finance#start');
    assert.equal(service.icon, 'chart', 'billing keyword infers the chart icon');
    assert.equal(service.theme, 'azure', 'azure is the default accent');
    assert.match(service.id, /^[0-9a-f-]{36}$/);

    const fetched = await request(base, serviceRoute(service.id));
    assert.equal(fetched.status, 200);
    assert.deepEqual(fetched.json.service, service);

    const all = await request(base, '/api/services');
    assert.equal(all.json.count, 4);
    assert.equal(all.json.services.at(-1).id, service.id, 'new services append to the end');
  });
});

test('POST /api/services accepts custom icon and accent and keeps internal paths intact', async () => {
  await withApp(async ({ base }) => {
    const created = await request(base, '/api/services', {
      method: 'POST',
      body: {
        displayName: 'Design Cloud',
        address: '/services/design-cloud?tab=assets#top',
        icon: 'cloud',
        theme: 'violet'
      }
    });

    assert.equal(created.status, 201);
    assert.equal(created.json.service.displayName, 'Design Cloud');
    assert.equal(created.json.service.address, '/services/design-cloud?tab=assets#top');
    assert.equal(created.json.service.icon, 'cloud');
    assert.equal(created.json.service.theme, 'violet');

    const pw = await request(base, '/api/services', {
      method: 'POST',
      body: { displayName: 'Password Vault', address: 'http://localhost:8080/vault' }
    });
    assert.equal(pw.status, 201);
    assert.equal(pw.json.service.icon, 'key', 'password keyword infers the key icon');
    assert.equal(pw.json.service.address, 'http://localhost:8080/vault');
  });
});

test('POST validation rejects missing or malformed fields with per-field errors', async () => {
  await withApp(async ({ base }) => {
    const cases = [
      { body: {}, fields: ['displayName', 'address'] },
      { body: { displayName: '   ', address: '/services/ok' }, fields: ['displayName'] },
      { body: { displayName: 'Valid name', address: '' }, fields: ['address'] },
      { body: { displayName: 'Valid name', address: '/services/help desk' }, fields: ['address'] },
      { body: { displayName: 'Valid name', address: '//evil.example/path' }, fields: ['address'] },
      { body: { displayName: 'Valid name', address: 'javascript:alert(1)' }, fields: ['address'] },
      { body: { displayName: 'Valid name', address: 'ftp://files.example.com/share' }, fields: ['address'] },
      { body: { displayName: 'Valid name', address: 'https://user:pass@example.com/' }, fields: ['address'] },
      { body: { displayName: 'Valid name', address: '/\\evil.example' }, fields: ['address'] },
      { body: { displayName: 'A'.repeat(49), address: '/services/ok' }, fields: ['displayName'] },
      { body: { displayName: 'Valid name', address: `https://example.com/${'a'.repeat(500)}` }, fields: ['address'] },
      { body: { displayName: 'Bad\u0000name', address: '/services/ok' }, fields: ['displayName'] },
      { body: { displayName: 42, address: '/services/ok' }, fields: ['displayName'] },
      { body: { displayName: 'Valid name', address: ['/services/ok'] }, fields: ['address'] },
      { body: { displayName: 'Valid name', address: '/services/ok', icon: 'rocket' }, fields: ['icon'] },
      { body: { displayName: 'Valid name', address: '/services/ok', theme: 'neon' }, fields: ['theme'] }
    ];

    for (const { body, fields } of cases) {
      const result = await request(base, '/api/services', { method: 'POST', body });
      assert.equal(result.status, 422, `expected 422 for ${JSON.stringify(body)}`);
      assert.equal(result.json.error.code, 'VALIDATION_ERROR');
      assert.deepEqual(Object.keys(result.json.error.fields).sort(), [...fields].sort());
      for (const field of fields) {
        assert.ok(result.json.error.fields[field].length > 0, `${field} has a message`);
      }
    }

    const arrayBody = await request(base, '/api/services', { method: 'POST', body: [] });
    assert.equal(arrayBody.status, 422);
    assert.ok(arrayBody.json.error.fields._form);

    const all = await request(base, '/api/services');
    assert.equal(all.json.count, 3, 'no invalid payload created a service');
  });
});

test('POST /api/services rejects duplicate names case-insensitively after normalization', async () => {
  await withApp(async ({ base }) => {
    const duplicate = await request(base, '/api/services', {
      method: 'POST',
      body: { displayName: '  it   HELP   desk ', address: '/services/other' }
    });
    assert.equal(duplicate.status, 409);
    assert.equal(duplicate.json.error.code, 'DUPLICATE_NAME');
    assert.equal(duplicate.json.error.fields.displayName, 'Choose a different Display Name.');
    assert.match(duplicate.json.error.message, /already exists/);

    const created = await request(base, '/api/services', {
      method: 'POST',
      body: { displayName: 'IT Help Desk', address: '/services/other' }
    });
    assert.equal(created.status, 409);
    const all = await request(base, '/api/services');
    assert.equal(all.json.count, 3);
  });
});

test('JSON body errors: malformed JSON is 400, oversized payload is 413, non-JSON media type is 415', async () => {
  await withApp(async ({ base }) => {
    const malformed = await request(base, '/api/services', {
      method: 'POST',
      rawBody: '{"displayName": "Broken"',
      headers: { 'Content-Type': 'application/json' }
    });
    assert.equal(malformed.status, 400);
    assert.equal(malformed.json.error.code, 'INVALID_JSON');

    const tooLarge = await request(base, '/api/services', {
      method: 'POST',
      rawBody: JSON.stringify({ displayName: 'Big', address: '/ok', padding: 'x'.repeat(40 * 1024) }),
      headers: { 'Content-Type': 'application/json' }
    });
    assert.equal(tooLarge.status, 413);
    assert.equal(tooLarge.json.error.code, 'PAYLOAD_TOO_LARGE');

    const wrongType = await request(base, '/api/services', {
      method: 'POST',
      rawBody: 'displayName=Hello',
      headers: { 'Content-Type': 'text/plain' }
    });
    assert.equal(wrongType.status, 415);
    assert.equal(wrongType.json.error.code, 'UNSUPPORTED_MEDIA_TYPE');

    const empty = await request(base, '/api/services', { method: 'POST' });
    assert.equal(empty.status, 422);
    assert.ok(empty.json.error.fields._form);
  });
});

test('PUT replaces a service, requires both core fields, and enforces unique names', async () => {
  await withApp(async ({ base }) => {
    const id = 'svc-password-access';

    const incomplete = await request(base, serviceRoute(id), {
      method: 'PUT',
      body: { displayName: 'Only a name' }
    });
    assert.equal(incomplete.status, 422);
    assert.deepEqual(Object.keys(incomplete.json.error.fields), ['address']);
    const unchanged = await request(base, serviceRoute(id));
    assert.equal(unchanged.json.service.displayName, 'Password & Access', 'failed PUT leaves the service intact');

    const conflict = await request(base, serviceRoute(id), {
      method: 'PUT',
      body: { displayName: 'it help desk', address: '/services/conflict' }
    });
    assert.equal(conflict.status, 409);
    assert.equal(conflict.json.error.code, 'DUPLICATE_NAME');

    const before = (await request(base, serviceRoute(id))).json.service;

    const updated = await request(base, serviceRoute(id), {
      method: 'PUT',
      body: { displayName: 'Access & Identity', address: 'https://id.example.com/login', icon: 'shield', theme: 'rose' }
    });
    assert.equal(updated.status, 200);
    const service = updated.json.service;
    assert.equal(service.id, id);
    assert.equal(service.displayName, 'Access & Identity');
    assert.equal(service.address, 'https://id.example.com/login');
    assert.equal(service.icon, 'shield');
    assert.equal(service.theme, 'rose');
    assert.equal(service.createdAt, before.createdAt, 'createdAt is preserved');
    assert.ok(Date.parse(service.updatedAt) >= Date.parse(before.updatedAt));

    const caseOnly = await request(base, serviceRoute(id), {
      method: 'PUT',
      body: { displayName: 'ACCESS & IDENTITY', address: '/services/password-access', icon: 'shield', theme: 'rose' }
    });
    assert.equal(caseOnly.status, 200, 'changing only letter case on the same service is allowed');

    const missing = await request(base, serviceRoute('missing-id'), {
      method: 'PUT',
      body: { displayName: 'Ghost', address: '/services/ghost' }
    });
    assert.equal(missing.status, 404);
    assert.equal(missing.json.error.code, 'NOT_FOUND');
  });
});

test('PATCH updates only the supplied fields and preserves appearance defaults', async () => {
  await withApp(async ({ base }) => {
    const id = 'svc-help-desk';

    const patchedName = await request(base, serviceRoute(id), {
      method: 'PATCH',
      body: { displayName: 'Service Desk' }
    });
    assert.equal(patchedName.status, 200);
    assert.equal(patchedName.json.service.displayName, 'Service Desk');
    assert.equal(patchedName.json.service.address, '/services/it-help-desk');
    assert.equal(patchedName.json.service.icon, 'headset');
    assert.equal(patchedName.json.service.theme, 'azure');

    const patchedTheme = await request(base, serviceRoute(id), {
      method: 'PATCH',
      body: { theme: 'violet' }
    });
    assert.equal(patchedTheme.status, 200);
    assert.equal(patchedTheme.json.service.theme, 'violet');
    assert.equal(patchedTheme.json.service.displayName, 'Service Desk');
    assert.equal(patchedTheme.json.service.icon, 'headset');

    const invalid = await request(base, serviceRoute(id), {
      method: 'PATCH',
      body: { address: 'javascript:void(0)' }
    });
    assert.equal(invalid.status, 422);
    assert.deepEqual(Object.keys(invalid.json.error.fields), ['address']);

    const conflict = await request(base, serviceRoute(id), {
      method: 'PATCH',
      body: { displayName: 'Network & Systems' }
    });
    assert.equal(conflict.status, 409);
    assert.equal(conflict.json.error.code, 'DUPLICATE_NAME');

    const missing = await request(base, serviceRoute('missing-id'), {
      method: 'PATCH',
      body: { displayName: 'Ghost' }
    });
    assert.equal(missing.status, 404);
    assert.equal(missing.json.error.code, 'NOT_FOUND');
  });
});

test('DELETE removes a service permanently and 404s afterwards', async () => {
  await withApp(async ({ base }) => {
    const removed = await request(base, serviceRoute('svc-help-desk'), { method: 'DELETE' });
    assert.equal(removed.status, 204);
    assert.equal(removed.text, '');

    const gone = await request(base, serviceRoute('svc-help-desk'));
    assert.equal(gone.status, 404);

    const again = await request(base, serviceRoute('svc-help-desk'), { method: 'DELETE' });
    assert.equal(again.status, 404);
    assert.equal(again.json.error.code, 'NOT_FOUND');

    const all = await request(base, '/api/services');
    assert.equal(all.json.count, 2);
    assert.deepEqual(all.json.services.map((service) => service.id), ['svc-password-access', 'svc-network-systems']);
  });
});

test('PUT /api/services/order persists a full reorder and rejects invalid orders', async () => {
  await withApp(async ({ base }) => {
    const initial = (await request(base, '/api/services')).json.services;
    assert.deepEqual(initial.map((service) => service.position), [0, 1, 2]);

    const reordered = ['svc-network-systems', 'svc-help-desk', 'svc-password-access'];
    const response = await request(base, '/api/services/order', { method: 'PUT', body: { order: reordered } });
    assert.equal(response.status, 200);
    assert.equal(response.json.count, 3);
    assert.deepEqual(response.json.services.map((service) => service.id), reordered);
    assert.deepEqual(response.json.services.map((service) => service.position), [0, 1, 2]);

    const listed = (await request(base, '/api/services')).json.services;
    assert.deepEqual(listed.map((service) => service.id), reordered);
    assert.equal(listed[0].displayName, 'Network & Systems');
    assert.equal(listed[0].createdAt, initial[2].createdAt, 'reordering preserves createdAt');
    assert.equal(listed[0].updatedAt, initial[2].updatedAt, 'reordering preserves updatedAt');

    const badCases = [
      { body: {}, fields: ['order'] },
      { body: { order: 'svc-help-desk' }, fields: ['order'] },
      { body: { order: [1, 2, 3] }, fields: ['order'] },
      { body: { order: ['svc-help-desk', 'svc-password-access'] }, fields: ['order'] },
      { body: { order: ['svc-help-desk', 'svc-help-desk', 'svc-password-access'] }, fields: ['order'] },
      { body: { order: ['svc-help-desk', 'svc-password-access', 'unknown-id'] }, fields: ['order'] },
      { body: [], fields: ['_form'] }
    ];
    for (const { body, fields } of badCases) {
      const invalid = await request(base, '/api/services/order', { method: 'PUT', body });
      assert.equal(invalid.status, 422, `expected 422 for ${JSON.stringify(body)}`);
      assert.equal(invalid.json.error.code, 'VALIDATION_ERROR');
      assert.deepEqual(Object.keys(invalid.json.error.fields), fields);
    }

    const unchanged = (await request(base, '/api/services')).json.services;
    assert.deepEqual(unchanged.map((service) => service.id), reordered, 'invalid orders leave the catalog intact');
  });
});

test('service order survives a store restart and a new service appends at the end', async () => {
  const dir = mkdtempSync(path.join(tmpdir(), 'mummi-order-'));
  const dbPath = path.join(dir, 'catalog.db');
  let ctx = null;

  try {
    ctx = await startTestApp({ dbPath });
    const desired = ['svc-password-access', 'svc-network-systems', 'svc-help-desk'];
    const ordered = await request(ctx.base, '/api/services/order', { method: 'PUT', body: { order: desired } });
    assert.equal(ordered.status, 200);

    const created = await request(ctx.base, '/api/services', {
      method: 'POST',
      body: { displayName: 'Fresh App', address: '/services/fresh-app' }
    });
    assert.equal(created.status, 201);
    assert.equal(created.json.service.position, 3);
    await ctx.close();
    ctx = null;

    ctx = await startTestApp({ dbPath });
    const reloaded = (await request(ctx.base, '/api/services')).json.services;
    assert.deepEqual(reloaded.map((service) => service.id), [...desired, created.json.service.id]);
    assert.deepEqual(reloaded.map((service) => service.position), [0, 1, 2, 3]);
  } finally {
    if (ctx) await ctx.close();
    rmSync(dir, { recursive: true, force: true });
  }
});

test('unknown API endpoints return a JSON 404', async () => {
  await withApp(async ({ base }) => {
    const unknown = await request(base, '/api/does-not-exist');
    assert.equal(unknown.status, 404);
    assert.equal(unknown.json.error.code, 'ENDPOINT_NOT_FOUND');
    assert.equal(unknown.headers.get('cache-control'), 'no-store');
  });
});

test('changes persist across store restarts and deleting every service does not re-seed demos', async () => {
  const dir = mkdtempSync(path.join(tmpdir(), 'mummi-portal-'));
  const dbPath = path.join(dir, 'catalog.db');
  let ctx = null;

  try {
    ctx = await startTestApp({ dbPath });
    let all = await request(ctx.base, '/api/services');
    assert.equal(all.json.count, 3, 'fresh database seeds three demos');

    const created = await request(ctx.base, '/api/services', {
      method: 'POST',
      body: { displayName: 'Intranet Home', address: 'intranet.example.com/home', icon: 'book', theme: 'emerald' }
    });
    assert.equal(created.status, 201);
    assert.equal(created.json.service.address, 'https://intranet.example.com/home');
    const createdId = created.json.service.id;

    const withCreated = await request(ctx.base, '/api/services');
    assert.equal(withCreated.json.count, 4);
    for (const service of withCreated.json.services) {
      const deleted = await request(ctx.base, serviceRoute(service.id), { method: 'DELETE' });
      assert.equal(deleted.status, 204);
    }
    assert.equal((await request(ctx.base, '/api/services')).json.count, 0);
    await ctx.close();
    ctx = null;

    // Restart with the same file: the emptied catalog must stay empty.
    ctx = await startTestApp({ dbPath });
    all = await request(ctx.base, '/api/services');
    assert.equal(all.json.count, 0, 'demos are not seeded again after deletion');

    // Add a pair of services and restart again to verify full persistence.
    const second = await request(ctx.base, '/api/services', {
      method: 'POST',
      body: { displayName: 'Intranet Home', address: '/services/intranet-home', icon: 'book', theme: 'emerald' }
    });
    assert.equal(second.status, 201);
    const payroll = await request(ctx.base, '/api/services', {
      method: 'POST',
      body: { displayName: 'Payroll', address: 'https://payroll.example.com', icon: 'chart', theme: 'amber' }
    });
    assert.equal(payroll.status, 201);
    await ctx.close();
    ctx = null;

    ctx = await startTestApp({ dbPath });
    all = await request(ctx.base, '/api/services');
    assert.equal(all.json.count, 2);
    assert.deepEqual(all.json.services.map((service) => service.displayName), ['Intranet Home', 'Payroll']);
    assert.equal(all.json.services[0].id, second.json.service.id);
    assert.equal(all.json.services[0].address, '/services/intranet-home');
    assert.equal(all.json.services[1].icon, 'chart');
    assert.equal(all.json.services[1].theme, 'amber');
    const first = await request(ctx.base, serviceRoute(createdId));
    assert.equal(first.status, 404, 'deleted service stays deleted after restart');
  } finally {
    if (ctx) await ctx.close();
    rmSync(dir, { recursive: true, force: true });
  }
});

test('a legacy database without a position column is upgraded automatically', async () => {
  const dir = mkdtempSync(path.join(tmpdir(), 'mummi-legacy-'));
  const dbPath = path.join(dir, 'catalog.db');
  const now = new Date().toISOString();
  const legacy = new DatabaseSync(dbPath);
  legacy.exec(`
    CREATE TABLE meta (key TEXT PRIMARY KEY, value TEXT NOT NULL);
    CREATE TABLE services (
      id TEXT PRIMARY KEY,
      display_name TEXT NOT NULL COLLATE NOCASE UNIQUE,
      address TEXT NOT NULL,
      icon TEXT NOT NULL,
      theme TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
    INSERT INTO meta (key, value) VALUES ('seeded', '${now}');
    INSERT INTO services (id, display_name, address, icon, theme, created_at, updated_at)
      VALUES ('one', 'First', '/services/first', 'layers', 'azure', '${now}', '${now}'),
             ('two', 'Second', '/services/second', 'cloud', 'amber', '${now}', '${now}');
  `);
  legacy.close();

  let ctx = null;
  try {
    ctx = await startTestApp({ dbPath });
    const listed = (await request(ctx.base, '/api/services')).json.services;
    assert.deepEqual(listed.map((service) => service.id), ['one', 'two']);
    assert.deepEqual(listed.map((service) => service.position), [0, 0]);

    const reordered = await request(ctx.base, '/api/services/order', {
      method: 'PUT',
      body: { order: ['two', 'one'] }
    });
    assert.equal(reordered.status, 200);
    assert.deepEqual(reordered.json.services.map((service) => service.id), ['two', 'one']);
  } finally {
    if (ctx) await ctx.close();
    rmSync(dir, { recursive: true, force: true });
  }
});

test('static pages, bundled assets, SPA fallback and 404 page are served correctly', async () => {
  await withApp(async ({ base }) => {
    const home = await request(base, '/', { headers: { Accept: 'text/html' } });
    assert.equal(home.status, 200);
    assert.match(home.headers.get('content-type'), /text\/html/);
    assert.match(home.text, /Mummi Service Portal/);
    assert.match(home.text, /id="service-grid"/);
    assert.equal(home.headers.get('cache-control'), 'no-cache');

    const slug = await request(base, '/services/it-help-desk', { headers: { Accept: 'text/html' } });
    assert.equal(slug.status, 200);
    assert.match(slug.headers.get('content-type'), /text\/html/);
    assert.match(slug.text, /id="service-root"/);
    assert.match(slug.text, /\/js\/service\.js/);

    const anySlug = await request(base, '/services/custom-slug/', { headers: { Accept: 'text/html' } });
    assert.equal(anySlug.status, 200, 'service shell is used for every /services/:slug');

    for (const asset of ['/css/tokens.css', '/css/service.css', '/js/service.js', '/js/icons.js', '/assets/favicon.svg', '/assets/fonts/inter-latin.woff2']) {
      const response = await fetch(base + asset);
      assert.equal(response.status, 200, `${asset} should be served`);
      await response.arrayBuffer();
    }

    const font = await fetch(base + '/assets/fonts/inter-latin.woff2');
    assert.match(font.headers.get('cache-control'), /max-age=604800/);

    const missingPage = await request(base, '/definitely-not-a-page', { headers: { Accept: 'text/html' } });
    assert.equal(missingPage.status, 404);
    assert.match(missingPage.headers.get('content-type'), /text\/html/);
    assert.match(missingPage.text, /This page took a wrong turn/);
    assert.match(missingPage.text, /Back to the portal/);

    const missingPlain = await request(base, '/definitely-not-a-page');
    assert.equal(missingPlain.status, 404);
    assert.equal(missingPlain.text, 'Not found');
  });
});

test('every response carries security headers and no x-powered-by header', async () => {
  await withApp(async ({ base }) => {
    const { headers } = await request(base, '/');
    assert.equal(headers.get('x-content-type-options'), 'nosniff');
    assert.equal(headers.get('x-frame-options'), 'DENY');
    assert.equal(headers.get('referrer-policy'), 'strict-origin-when-cross-origin');
    assert.match(headers.get('permissions-policy'), /camera=\(\)/);
    const csp = headers.get('content-security-policy');
    assert.match(csp, /default-src 'self'/);
    assert.match(csp, /script-src 'self'/);
    assert.match(csp, /font-src 'self'/);
    assert.equal(headers.get('x-powered-by'), null);
  });
});
