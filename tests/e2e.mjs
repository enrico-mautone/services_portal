/* Mummi Service Portal — end-to-end suite.
   Spawns the real Express + SQLite server against a throwaway database,
   drives local Chrome through playwright-core and walks every user journey. */

import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PORT = Number(process.env.E2E_PORT) || 4321;
const BASE = `http://127.0.0.1:${PORT}`;
const SHOT_DIR = path.join(ROOT, 'tests', 'shots');
const WORK_DIR = mkdtempSync(path.join(tmpdir(), 'mummi-e2e-'));
const DB_PATH = path.join(WORK_DIR, 'catalog.db');

function findChrome() {
  const candidates = [
    process.env.CHROME_PATH,
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    'C:/Program Files/Microsoft/Edge/Application/msedge.exe'
  ].filter(Boolean);
  for (const candidate of candidates) {
    if (existsSync(candidate)) return candidate;
  }
  return undefined;
}

function startServer() {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, ['server.js'], {
      cwd: ROOT,
      env: { ...process.env, PORT: String(PORT), HOST: '127.0.0.1', MUMMI_DB_PATH: DB_PATH },
      stdio: ['ignore', 'pipe', 'pipe']
    });
    let output = '';
    const timer = setTimeout(() => {
      child.kill();
      reject(new Error('Server did not start in time:\n' + output));
    }, 15000);
    const onData = (chunk) => {
      output += String(chunk);
      if (output.includes('Mummi Service Portal running')) {
        clearTimeout(timer);
        resolve(child);
      }
    };
    child.stdout.on('data', onData);
    child.stderr.on('data', onData);
    child.on('exit', (code) => {
      clearTimeout(timer);
      reject(new Error(`Server exited early with code ${code}:\n${output}`));
    });
  });
}

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const text = async (locator) => (await locator.textContent()).trim();
const quote = (value) => `\u201c${value}\u201d`;

async function main() {
  mkdirSync(SHOT_DIR, { recursive: true });
  let server = await startServer();
  const browser = await chromium.launch({ executablePath: findChrome(), headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, locale: 'en-US' });
  const page = await context.newPage();

  const consoleErrors = [];
  const expectedConsoleNoise = [];
  const expectedNoise = /Failed to load resource: the server responded with a status of 409 \(Conflict\)/;
  const requestFailures = [];
  const unexpectedHttpErrors = [];

  const watchConsole = (target, label) => {
    target.on('console', (msg) => {
      if (msg.type() !== 'error') return;
      // Chrome logs every non-2xx fetch response as a console error. The duplicate-name
      // check below intentionally receives one 409, which is asserted separately.
      if (expectedNoise.test(msg.text())) {
        expectedConsoleNoise.push(`[${label}] ${msg.text()}`);
        return;
      }
      consoleErrors.push(`[${label}] ${msg.text()}`);
    });
    target.on('pageerror', (err) => consoleErrors.push(`[${label}] pageerror: ${err.message}`));
  };
  watchConsole(page, 'portal');
  context.on('page', (popup) => watchConsole(popup, 'popup'));

  page.on('requestfailed', (req) => requestFailures.push(`${req.method()} ${req.url()} — ${req.failure()?.errorText || 'failed'}`));
  page.on('response', (res) => {
    // API validation errors (409 duplicate, etc.) are expected; everything else >= 400 is a bug.
    if (res.status() >= 400 && !res.url().includes('/api/')) {
      unexpectedHttpErrors.push(`${res.status()} ${res.url()}`);
    }
  });

  /* ------------------------------- helpers ------------------------------- */

  const card = (title) =>
    page
      .locator('#service-grid > .service-card')
      .filter({ has: page.locator('.card-title', { hasText: new RegExp('^' + escapeRegex(title) + '$') }) });

  const cardTitles = () => page.locator('#service-grid > .service-card .card-title').allTextContents();
  const waitOpen = (id) => page.waitForFunction((dialogId) => document.getElementById(dialogId).open, id);
  const waitClosed = (id) => page.waitForFunction((dialogId) => !document.getElementById(dialogId).open, id);
  const clearToasts = () => page.evaluate(() => document.querySelectorAll('.toast').forEach((node) => node.remove()));
  const lastToast = async () => text(page.locator('.toast-message').last());
  const isVisible = async (selector) => page.locator(selector).isVisible();
  const waitForCards = (count) =>
    page.waitForFunction(
      (expected) => {
        const grid = document.getElementById('service-grid');
        const status = document.getElementById('portal-status');
        return (
          status.dataset.state === 'online' &&
          grid.getAttribute('aria-busy') === 'false' &&
          grid.querySelectorAll(':scope > .service-card').length === expected
        );
      },
      count,
      { timeout: 8000 }
    );

  async function openInNewTab(cardLocator) {
    const pagePromise = context.waitForEvent('page');
    await cardLocator.click();
    const popup = await pagePromise;
    await popup.waitForLoadState('domcontentloaded');
    await popup.waitForSelector('#svc-title', { timeout: 8000 });
    return popup;
  }

  async function deleteCardByTrash(title) {
    await card(title).locator('.card-delete').click();
    await waitOpen('delete-dialog');
    await page.click('#delete-confirm-button');
    await waitClosed('delete-dialog');
    await page.waitForFunction(
      (t) =>
        !Array.from(document.querySelectorAll('#service-grid > .service-card .card-title')).some(
          (node) => node.textContent === t
        ),
      title
    );
    assert.equal(await lastToast(), `Deleted ${quote(title)}.`);
    await clearToasts();
  }

  const consoleChecks = [];
  async function step(name, fn) {
    try {
      await fn();
      consoleChecks.push({ name, ok: true });
      console.log('  \u2714 ' + name);
    } catch (error) {
      consoleChecks.push({ name, ok: false, error });
      console.log('  \u2716 ' + name + '\n      ' + String(error.message || error).split('\n').join('\n      '));
      throw error;
    }
  }

  try {
    /* ------------------------------------------------------------------- */
    await step('initial render shows three demo cards in a polished desktop shell', async () => {
      await page.goto(BASE, { waitUntil: 'networkidle' });
      await waitForCards(3);
      await page.waitForTimeout(900);

      assert.equal(await page.title(), 'Mummi Service Portal');
      assert.equal(await text(page.locator('#hero-title')), 'Mummi Service Portal');
      assert.equal(await text(page.locator('#service-count')), '3 services');
      assert.equal(await page.getAttribute('#portal-status', 'data-state'), 'online');
      assert.equal(await text(page.locator('#portal-status-text')), 'Catalog online');

      assert.equal(await page.locator('#config-button').isEnabled(), true);
      assert.equal(await text(page.locator('#config-label')), 'Configure');
      assert.equal(await page.getAttribute('#config-button', 'aria-pressed'), 'false');
      assert.equal(await isVisible('#view-hint'), true);
      assert.equal(await isVisible('#edit-badge'), false);
      assert.equal(await isVisible('#edit-actions'), false);
      assert.equal(await page.locator('#service-grid .add-card').count(), 0);

      assert.deepEqual(await cardTitles(), ['IT Help Desk', 'Password & Access', 'Network & Systems']);
      assert.deepEqual(
        await page.locator('#service-grid > .service-card').evaluateAll((nodes) => nodes.map((node) => node.tagName)),
        ['A', 'A', 'A']
      );
      assert.deepEqual(
        await page.locator('#service-grid > .service-card').evaluateAll((nodes) => nodes.map((node) => node.dataset.theme)),
        ['azure', 'amber', 'emerald']
      );
      assert.deepEqual(
        await page.locator('#service-grid > .service-card .icon-tile use').evaluateAll((nodes) => nodes.map((n) => n.getAttribute('href'))),
        ['#icon-headset', '#icon-key', '#icon-pulse']
      );
      assert.deepEqual(
        await page.locator('#service-grid > .service-card .card-address-text').allTextContents(),
        ['/services/it-help-desk', '/services/password-access', '/services/network-status']
      );
      for (const title of ['IT Help Desk', 'Password & Access', 'Network & Systems']) {
        const link = card(title);
        assert.equal(await link.getAttribute('target'), '_blank');
        assert.equal(await link.getAttribute('rel'), 'noopener noreferrer');
        assert.ok(await link.getAttribute('href'), 'card link has an href');
      }

      const fonts = await page.evaluate(async () => {
        await document.fonts.ready;
        return {
          status: document.fonts.status,
          inter: document.fonts.check('14px Inter'),
          jakarta: document.fonts.check('700 24px "Plus Jakarta Sans"')
        };
      });
      assert.equal(fonts.status, 'loaded');
      assert.equal(fonts.inter, true, 'Inter is bundled and loaded locally');
      assert.equal(fonts.jakarta, true, 'Plus Jakarta Sans is bundled and loaded locally');

      // Cards slide in with a stagger; measure only once they have settled.
      await page.evaluate(() =>
        Promise.all(
          document
            .getElementById('service-grid')
            .getAnimations({ subtree: true })
            .filter((animation) => animation.effect.getTiming().iterations !== Infinity)
            .map((animation) => animation.finished.catch(() => {}))
        )
      );

      const layout = await page.evaluate(() => {
        const cards = Array.from(document.querySelectorAll('#service-grid > .service-card')).map((node) =>
          node.getBoundingClientRect().toJSON()
        );
        return {
          cards,
          overflow: document.documentElement.scrollWidth - window.innerWidth,
          display: getComputedStyle(document.getElementById('service-grid')).display
        };
      });
      assert.ok(layout.overflow <= 1, 'no horizontal overflow at 1440');
      assert.equal(layout.display, 'flex', 'card grid uses a wrapping flex layout');
      assert.ok(Math.abs(layout.cards[0].y - layout.cards[1].y) < 2, 'first two cards share a row');
      assert.ok(Math.abs(layout.cards[1].y - layout.cards[2].y) < 2, 'three demos sit side by side');
      for (const box of layout.cards) {
        assert.ok(box.width >= 240 && box.width <= 282, 'desktop cards stay in the 240–280px range');
      }

      await page.screenshot({ path: path.join(SHOT_DIR, 'dashboard-1440.png'), fullPage: true });
    });

    /* ------------------------------------------------------------------- */
    await step('clicking each service card opens its destination page in a new tab', async () => {
      const help = await openInNewTab(card('IT Help Desk'));
      assert.equal(new URL(help.url()).pathname, '/services/it-help-desk');
      assert.equal(await help.title(), 'IT Help Desk · Mummi Service Portal');
      assert.equal(await text(help.locator('#svc-title')), 'Help is closer than you think.');
      assert.equal(await help.getAttribute('body', 'data-theme'), 'azure');
      assert.equal(await help.locator('.svc-highlight').count(), 4);
      assert.equal(await help.locator('.svc-step').count(), 3);
      assert.equal(await help.locator('.svc-faq').count(), 3);
      assert.equal(await help.locator('.svc-glance-row').count(), 5);
      await help.waitForTimeout(700);
      await help.screenshot({ path: path.join(SHOT_DIR, 'service-help-desk-1440.png'), fullPage: true });
      await help.close();

      const access = await openInNewTab(card('Password & Access'));
      assert.equal(new URL(access.url()).pathname, '/services/password-access');
      assert.equal(await access.title(), 'Password & Access · Mummi Service Portal');
      assert.equal(await text(access.locator('#svc-title')), 'Get back in. Keep everyone else out.');
      assert.equal(await access.getAttribute('body', 'data-theme'), 'amber');
      assert.equal(await access.locator('.svc-note').count(), 1);
      assert.equal(await access.locator('.svc-contact').count(), 1);
      // FAQ accordion opens in place.
      await access.locator('.svc-faq summary').first().click();
      assert.equal(await access.locator('.svc-faq').first().evaluate((node) => node.open), true);
      await access.close();

      const network = await openInNewTab(card('Network & Systems'));
      assert.equal(new URL(network.url()).pathname, '/services/network-status');
      assert.equal(await network.title(), 'Network & Systems · Mummi Service Portal');
      assert.equal(await text(network.locator('#svc-title')), 'Everything connected. Everything visible.');
      assert.equal(await network.getAttribute('body', 'data-theme'), 'emerald');
      assert.equal(await network.locator('.svc-system').count(), 6);
      assert.equal(await network.locator('#systems').count(), 1);
      await network.close();

      assert.equal(context.pages().length, 1, 'new-tab destinations close without touching the portal');
      assert.deepEqual(await cardTitles(), ['IT Help Desk', 'Password & Access', 'Network & Systems']);
    });

    /* ------------------------------------------------------------------- */
    await step('Configure button toggles edit mode and swaps cards for edit controls', async () => {
      await page.click('#config-button');
      await page.waitForSelector('#section-bar[data-mode="edit"]');
      assert.equal(await text(page.locator('#config-label')), 'Done');
      assert.equal(await page.getAttribute('#config-button', 'aria-pressed'), 'true');
      assert.equal(await isVisible('#edit-badge'), true);
      assert.equal(await isVisible('#view-hint'), false);
      assert.equal(await isVisible('#edit-actions'), true);
      assert.equal(await isVisible('#add-service-button'), true);
      assert.deepEqual(
        await page.locator('#service-grid > .service-card').evaluateAll((nodes) => nodes.map((node) => node.tagName)),
        ['ARTICLE', 'ARTICLE', 'ARTICLE']
      );
      assert.equal(await page.locator('#service-grid a.service-card').count(), 0);
      assert.equal(await page.locator('#service-grid .add-card').count(), 1);
      assert.equal(await page.locator('#service-grid > .service-card .card-delete').count(), 3);
      assert.equal(await page.locator('#service-grid > .service-card .card-edit-main').count(), 3);

      // Escape closes an edit dialog without saving anything.
      await card('Network & Systems').locator('.card-edit-main').click();
      await waitOpen('service-dialog');
      assert.equal(await text(page.locator('#service-dialog-title')), 'Update this service');
      await page.keyboard.press('Escape');
      await waitClosed('service-dialog');
      assert.equal(await text(card('Network & Systems').locator('.card-title')), 'Network & Systems');
      assert.equal(await isVisible('#service-dialog'), false);

      // Toggling back restores view mode, then return to edit mode for the CRUD journey.
      await page.click('#config-button');
      await page.waitForSelector('#section-bar[data-mode="view"]');
      assert.equal(await text(page.locator('#config-label')), 'Configure');
      assert.equal(await page.locator('#service-grid a.service-card').count(), 3);
      assert.equal(await page.locator('#service-grid .add-card').count(), 0);
      await page.click('#config-button');
      await page.waitForSelector('#section-bar[data-mode="edit"]');
    });

    /* ------------------------------------------------------------------- */
    await step('edit dialog validates fields, updates name/address/icon/accent and persists', async () => {
      await card('IT Help Desk').locator('.card-edit-main').click();
      await waitOpen('service-dialog');
      await page.waitForFunction(() => document.activeElement && document.activeElement.id === 'service-name');

      assert.equal(await text(page.locator('#service-dialog-eyebrow')), 'Edit service');
      assert.equal(await text(page.locator('#service-dialog-title')), 'Update this service');
      assert.equal(await text(page.locator('#service-submit-label')), 'Save changes');
      assert.equal(await page.inputValue('#service-name'), 'IT Help Desk');
      assert.equal(await page.inputValue('#service-address'), '/services/it-help-desk');
      assert.equal(await isVisible('#service-delete-button'), true);
      assert.equal(await page.locator('#icon-picker .icon-option').count(), 50);
      assert.equal(await page.locator('#theme-picker .theme-option').count(), 5);
      assert.equal(await page.getAttribute('#icon-picker .icon-option[data-icon="headset"]', 'aria-checked'), 'true');
      assert.equal(await page.getAttribute('#theme-picker .theme-option[data-theme-option="azure"]', 'aria-checked'), 'true');
      assert.equal(await page.getAttribute('#service-dialog', 'data-theme'), 'azure');

      // Invalid submit: required name and unsafe address scheme.
      await page.fill('#service-name', '   ');
      await page.fill('#service-address', 'javascript:alert(1)');
      await page.click('#service-submit-button');
      assert.equal(await isVisible('#service-name-error'), true);
      assert.equal(await text(page.locator('#service-name-error')), 'Display Name is required.');
      assert.equal(await text(page.locator('#service-address-error')), 'Only http://, https://, or internal /paths are supported.');
      assert.equal(await isVisible('#service-address-error'), true);
      assert.ok(await page.locator('#field-name').evaluate((node) => node.classList.contains('has-error')));
      assert.ok(await page.locator('#field-address').evaluate((node) => node.classList.contains('has-error')));
      assert.equal(await page.evaluate(() => document.activeElement.id), 'service-name');
      assert.equal(await page.locator('#service-dialog').evaluate((node) => node.open), true);

      // Fixing the name clears only its error; fixing the address clears the other.
      await page.fill('#service-name', '  IT   Helpdesk  ');
      assert.equal(await isVisible('#service-name-error'), false);
      assert.equal(await isVisible('#service-address-error'), true);
      await page.fill('#service-address', 'intranet.example.com/help');
      assert.equal(await isVisible('#service-address-error'), false);

      // Pick icon + accent, and verify keyboard navigation inside the radio groups.
      await page.click('#icon-picker .icon-option[data-icon="ticket"]');
      assert.equal(await page.getAttribute('#icon-picker .icon-option[data-icon="ticket"]', 'aria-checked'), 'true');
      assert.equal(await page.locator('#service-dialog-icon use').getAttribute('href'), '#icon-ticket');
      assert.equal(await page.evaluate(() => document.activeElement.dataset.icon), 'ticket');
      await page.keyboard.press('ArrowRight');
      assert.equal(await page.getAttribute('#icon-picker .icon-option[data-icon="book"]', 'aria-checked'), 'true');
      assert.equal(await page.evaluate(() => document.activeElement.dataset.icon), 'book');
      await page.keyboard.press('ArrowLeft');
      assert.equal(await page.getAttribute('#icon-picker .icon-option[data-icon="ticket"]', 'aria-checked'), 'true');
      assert.equal(await page.locator('#icon-picker .icon-option[data-icon="bot"]').count(), 1);
      await page.click('#icon-picker .icon-option[data-icon="bot"]');
      assert.equal(await page.locator('#service-dialog-icon use').getAttribute('href'), '#icon-bot');
      await page.click('#icon-picker .icon-option[data-icon="ticket"]');

      await page.click('#theme-picker .theme-option[data-theme-option="violet"]');
      assert.equal(await page.getAttribute('#theme-picker .theme-option[data-theme-option="violet"]', 'aria-checked'), 'true');
      assert.equal(await page.getAttribute('#theme-picker .theme-option[data-theme-option="azure"]', 'aria-checked'), 'false');
      assert.equal(await page.getAttribute('#service-dialog', 'data-theme'), 'violet');

      await page.click('#service-submit-button');
      await waitClosed('service-dialog');
      assert.equal(await lastToast(), `Updated ${quote('IT Helpdesk')}.`);
      await clearToasts();

      const updated = card('IT Helpdesk');
      assert.equal(await updated.count(), 1);
      assert.equal(await card('IT Help Desk').count(), 0);
      assert.equal(await text(updated.locator('.card-title')), 'IT Helpdesk');
      assert.equal(await text(updated.locator('.card-address-text')), 'intranet.example.com/help');
      assert.equal(await updated.getAttribute('data-theme'), 'violet');
      assert.equal(await updated.locator('.icon-tile use').getAttribute('href'), '#icon-ticket');

      // Update persisted on the server.
      const apiList = await page.evaluate(() => fetch('/api/services').then((res) => res.json()));
      const saved = apiList.services.find((service) => service.displayName === 'IT Helpdesk');
      assert.ok(saved, 'renamed service returned by the API');
      assert.equal(saved.address, 'https://intranet.example.com/help');
      assert.equal(saved.icon, 'ticket');
      assert.equal(saved.theme, 'violet');
    });

    /* ------------------------------------------------------------------- */
    await step('add dialog validates, rejects duplicates, infers icons and saves new services', async () => {
      await page.click('#add-service-button');
      await waitOpen('service-dialog');
      await page.waitForFunction(() => document.activeElement && document.activeElement.id === 'service-name');
      assert.equal(await text(page.locator('#service-dialog-eyebrow')), 'New service');
      assert.equal(await text(page.locator('#service-dialog-title')), 'Add a service');
      assert.equal(await text(page.locator('#service-submit-label')), 'Add service');
      assert.equal(await isVisible('#service-delete-button'), false);
      assert.equal(await page.inputValue('#service-name'), '');
      assert.equal(await page.inputValue('#service-address'), '');
      assert.equal(await page.getAttribute('#icon-picker .icon-option[data-icon="layers"]', 'aria-checked'), 'true');
      assert.equal(await page.getAttribute('#theme-picker .theme-option[data-theme-option="azure"]', 'aria-checked'), 'true');

      // Empty submit shows both required errors.
      await page.click('#service-submit-button');
      assert.equal(await text(page.locator('#service-name-error')), 'Display Name is required.');
      assert.equal(await text(page.locator('#service-address-error')), 'Address is required.');
      assert.equal(await page.evaluate(() => document.activeElement.id), 'service-name');

      // Protocol-relative addresses are rejected.
      await page.fill('#service-name', 'Status Page');
      await page.fill('#service-address', '//evil.example');
      await page.click('#service-submit-button');
      assert.equal(await isVisible('#service-name-error'), false);
      assert.equal(
        await text(page.locator('#service-address-error')),
        'Use a full https:// link or an internal path starting with a single /.'
      );

      // Duplicate name is refused by the server with a field error.
      await page.fill('#service-address', 'status.mummi.example');
      await page.fill('#service-name', 'Password & Access');
      await page.click('#service-submit-button');
      await page.waitForSelector('#service-name-error:not([hidden])');
      assert.equal(await text(page.locator('#service-name-error')), 'Choose a different Display Name.');
      assert.equal(await page.evaluate(() => document.activeElement.id), 'service-name');
      assert.equal(await page.locator('#service-dialog').evaluate((node) => node.open), true);
      assert.equal(await isVisible('#service-form-error'), false);

      // Typing a name infers a fitting icon until the person picks one manually.
      await page.fill('#service-name', '  Expense   Reports ');
      assert.equal(await isVisible('#service-name-error'), false);
      assert.equal(await page.getAttribute('#icon-picker .icon-option[data-icon="chart"]', 'aria-checked'), 'true');
      assert.equal(await page.locator('#service-dialog-icon use').getAttribute('href'), '#icon-chart');
      await page.fill('#service-address', 'expenses.example.com');

      await page.click('#service-submit-button');
      await waitClosed('service-dialog');
      assert.equal(await lastToast(), `Added ${quote('Expense Reports')} to your portal.`);
      await clearToasts();

      const expense = card('Expense Reports');
      assert.equal(await expense.count(), 1);
      assert.equal(await text(expense.locator('.card-address-text')), 'expenses.example.com');
      assert.equal(await expense.getAttribute('data-theme'), 'azure');
      assert.equal(await expense.locator('.icon-tile use').getAttribute('href'), '#icon-chart');
      assert.equal(await text(page.locator('#service-count')), '4 services');
      assert.equal(await page.locator('#service-grid .add-card').count(), 1);

      // Add a second service with an internal /services path.
      await page.click('#add-service-button');
      await waitOpen('service-dialog');
      await page.fill('#service-name', 'Team Handbook');
      await page.fill('#service-address', '/services/team-handbook');
      assert.equal(await page.getAttribute('#icon-picker .icon-option[data-icon="book"]', 'aria-checked'), 'true');
      assert.equal(await isVisible('#service-address-error'), false);
      await page.click('#service-submit-button');
      await waitClosed('service-dialog');
      assert.equal(await lastToast(), `Added ${quote('Team Handbook')} to your portal.`);
      await clearToasts();

      assert.equal(await page.locator('#service-grid > .service-card').count(), 5);
      assert.equal(await text(page.locator('#service-count')), '5 services');
      assert.equal(await card('Team Handbook').locator('.icon-tile use').getAttribute('href'), '#icon-book');

      const apiList = await page.evaluate(() => fetch('/api/services').then((res) => res.json()));
      assert.deepEqual(
        apiList.services.map((service) => [service.displayName, service.address, service.icon, service.theme]),
        [
          ['IT Helpdesk', 'https://intranet.example.com/help', 'ticket', 'violet'],
          ['Password & Access', '/services/password-access', 'key', 'amber'],
          ['Network & Systems', '/services/network-status', 'pulse', 'emerald'],
          ['Expense Reports', 'https://expenses.example.com/', 'chart', 'azure'],
          ['Team Handbook', '/services/team-handbook', 'book', 'azure']
        ]
      );
    });

    /* ------------------------------------------------------------------- */
    await step('view mode renders real links; changes survive reload and unknown internal paths get a fallback page', async () => {
      await page.click('#config-button');
      await page.waitForSelector('#section-bar[data-mode="view"]');
      assert.equal(await page.locator('#service-grid a.service-card').count(), 5);
      assert.equal(await page.locator('#service-grid .add-card').count(), 0);
      assert.equal(await card('IT Helpdesk').getAttribute('href'), 'https://intranet.example.com/help');
      assert.equal(await card('Expense Reports').getAttribute('href'), 'https://expenses.example.com/');
      assert.equal(await card('Team Handbook').getAttribute('href'), '/services/team-handbook');
      assert.equal(await card('IT Helpdesk').getAttribute('target'), '_blank');

      const fallback = await openInNewTab(card('Team Handbook'));
      assert.equal(new URL(fallback.url()).pathname, '/services/team-handbook');
      assert.equal(await fallback.title(), 'Service destination · Mummi Service Portal');
      assert.equal(await text(fallback.locator('#svc-title')), 'No bundled page for this path yet.');
      assert.equal(await fallback.locator('.svc-btn--portal').getAttribute('href'), '/');
      await fallback.close();

      await page.reload({ waitUntil: 'networkidle' });
      await waitForCards(5);
      assert.equal(await text(page.locator('#portal-status-text')), 'Catalog online');
      assert.deepEqual(await cardTitles(), [
        'IT Helpdesk',
        'Password & Access',
        'Network & Systems',
        'Expense Reports',
        'Team Handbook'
      ]);
      assert.equal(await page.locator('#service-grid a.service-card').count(), 5, 'reload returns to view mode');
      assert.equal(await text(page.locator('#config-label')), 'Configure');
      assert.equal(await text(page.locator('#service-count')), '5 services');
    });

    /* ------------------------------------------------------------------- */
    await step('cards can be dragged and moved with the keyboard in edit mode, and the order persists', async () => {
      const before = await cardTitles();
      assert.deepEqual(before, [
        'IT Helpdesk',
        'Password & Access',
        'Network & Systems',
        'Expense Reports',
        'Team Handbook'
      ]);

      await page.click('#config-button');
      await page.waitForSelector('#section-bar[data-mode="edit"]');
      assert.equal(await page.locator('#service-grid > .service-card .card-drag').count(), 5);
      assert.equal(await page.locator('#service-grid a.service-card .card-drag').count(), 0);

      const overlaps = await card('IT Helpdesk').evaluate((article) => {
        const rect = (selector) => article.querySelector(selector).getBoundingClientRect();
        const grip = rect('.card-drag');
        const hit = (other) =>
          grip.left < other.right && grip.right > other.left && grip.top < other.bottom && grip.bottom > other.top;
        return { trash: hit(rect('.card-delete')), chip: hit(rect('.edit-chip')) };
      });
      assert.deepEqual(overlaps, { trash: false, chip: false }, 'reorder grip clears other card buttons on desktop');

      // Escape abandons a drag in progress: nothing moves and edit mode stays on.
      const cancelGrip = await card('IT Helpdesk').locator('.card-drag').boundingBox();
      const cancelTarget = await card('Team Handbook').boundingBox();
      await page.mouse.move(cancelGrip.x + cancelGrip.width / 2, cancelGrip.y + cancelGrip.height / 2);
      await page.mouse.down();
      await page.mouse.move(cancelTarget.x + cancelTarget.width * 0.75, cancelTarget.y + cancelTarget.height / 2, {
        steps: 12
      });
      await page.keyboard.press('Escape');
      assert.equal(await page.locator('.drag-ghost').count(), 0, 'Escape removes the drag ghost');
      await page.mouse.up();
      assert.deepEqual(await cardTitles(), before, 'Escape leaves the order unchanged');
      assert.equal(await page.getAttribute('#section-bar', 'data-mode'), 'edit');

      // Drag the first card's grip onto the right edge of the last card.
      const grip = await card('IT Helpdesk').locator('.card-drag').boundingBox();
      const destination = await card('Team Handbook').boundingBox();
      assert.ok(grip && destination, 'drag handle and target card are visible');
      await page.mouse.move(grip.x + grip.width / 2, grip.y + grip.height / 2);
      await page.mouse.down();
      await page.mouse.move(destination.x + destination.width * 0.75, destination.y + destination.height / 2, {
        steps: 12
      });
      await page.waitForFunction(() => document.body.classList.contains('is-reordering-cards'));
      assert.equal(await page.locator('.drag-ghost').count(), 1, 'drag ghost follows the pointer');
      const dragSaved = page.waitForResponse(
        (response) => response.url().endsWith('/api/services/order') && response.request().method() === 'PUT'
      );
      await page.mouse.up();
      assert.equal((await dragSaved).status(), 200);

      const afterDrag = [
        'Password & Access',
        'Network & Systems',
        'Expense Reports',
        'Team Handbook',
        'IT Helpdesk'
      ];
      await page.waitForFunction(
        (expected) =>
          JSON.stringify(
            Array.from(document.querySelectorAll('#service-grid > .service-card .card-title')).map(
              (node) => node.textContent
            )
          ) === JSON.stringify(expected),
        afterDrag
      );
      assert.deepEqual(await cardTitles(), afterDrag);
      assert.equal(await page.locator('.drag-ghost').count(), 0, 'ghost removed after drop');

      const apiOrder = await page.evaluate(() => fetch('/api/services').then((res) => res.json()));
      assert.deepEqual(apiOrder.services.map((service) => service.displayName), afterDrag);
      assert.deepEqual(apiOrder.services.map((service) => service.position), [0, 1, 2, 3, 4]);

      // Keyboard arrow moves one position and announces the new place.
      const firstGrip = card('Password & Access').locator('.card-drag');
      await firstGrip.focus();
      const keyboardSaved = page.waitForResponse(
        (response) => response.url().endsWith('/api/services/order') && response.request().method() === 'PUT'
      );
      await page.keyboard.press('ArrowRight');
      assert.equal((await keyboardSaved).status(), 200);
      await page.waitForFunction(
        () =>
          Array.from(document.querySelectorAll('#service-grid > .service-card .card-title'))[0].textContent ===
          'Network & Systems'
      );
      assert.equal(
        await text(page.locator('#reorder-status')),
        'Moved Password & Access to position 2 of 5.'
      );
      const afterKeyboard = [
        'Network & Systems',
        'Password & Access',
        'Expense Reports',
        'Team Handbook',
        'IT Helpdesk'
      ];
      assert.deepEqual(await cardTitles(), afterKeyboard);

      // Order survives a full reload.
      await page.reload({ waitUntil: 'networkidle' });
      await waitForCards(5);
      assert.deepEqual(await cardTitles(), afterKeyboard);
      await page.click('#config-button');
      await page.waitForSelector('#section-bar[data-mode="edit"]');
      assert.deepEqual(await cardTitles(), afterKeyboard);
      await page.click('#config-button');
      await page.waitForSelector('#section-bar[data-mode="view"]');
    });

    /* ------------------------------------------------------------------- */
    await step('responsive layouts hold at 1024, 768 and 390 with mobile-safe dialogs', async () => {
      const overflow = () => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);

      // 1024: tablet, two cards per row.
      await page.setViewportSize({ width: 1024, height: 900 });
      await page.waitForTimeout(400);
      assert.ok((await overflow()) <= 1, 'no horizontal overflow at 1024');
      const row1024 = await page.evaluate(() =>
        Array.from(document.querySelectorAll('#service-grid > .service-card')).map((node) => {
          const box = node.getBoundingClientRect();
          return { y: box.y, left: box.left, right: box.right, width: box.width };
        })
      );
      assert.ok(Math.abs(row1024[0].y - row1024[1].y) < 2, 'first two cards share a row at 1024');
      assert.ok(row1024[2].y > row1024[0].y, 'third card wraps below the first row at 1024');
      for (const box of row1024) {
        assert.ok(box.left >= 0 && box.right <= 1024.5, 'cards fit inside the 1024 viewport');
        assert.ok(box.width <= 361, 'cards keep a comfortable measure at 1024');
      }
      await page.screenshot({ path: path.join(SHOT_DIR, 'dashboard-1024.png'), fullPage: true });

      // 768: tablet portrait, two cards per row.
      await page.setViewportSize({ width: 768, height: 1024 });
      await page.waitForTimeout(400);
      assert.ok((await overflow()) <= 1, 'no horizontal overflow at 768');
      const row768 = await page.evaluate(() =>
        Array.from(document.querySelectorAll('#service-grid > .service-card')).map((node) => {
          const box = node.getBoundingClientRect();
          return { y: box.y, left: box.left, right: box.right };
        })
      );
      assert.ok(Math.abs(row768[0].y - row768[1].y) < 2, 'first two cards share a row at 768');
      assert.ok(row768[2].y > row768[0].y, 'third card wraps below the first row at 768');
      for (const box of row768) assert.ok(box.left >= 0 && box.right <= 768.5, 'cards fit inside the 768 viewport');
      await page.screenshot({ path: path.join(SHOT_DIR, 'dashboard-768.png'), fullPage: true });

      // 390: phone, compact two-column grid that still fits the screen.
      await page.setViewportSize({ width: 390, height: 844 });
      await page.waitForTimeout(400);
      assert.ok((await overflow()) <= 1, 'no horizontal overflow at 390');
      const mobileLayout = await page.evaluate(() => ({
        cards: Array.from(document.querySelectorAll('#service-grid > .service-card')).map((node) => {
          const box = node.getBoundingClientRect();
          return { y: box.y, left: box.left, right: box.right, width: box.width };
        }),
        statusVisible: getComputedStyle(document.getElementById('portal-status')).display !== 'none'
      }));
      assert.equal(mobileLayout.statusVisible, false, 'status pill collapses on phones');
      assert.ok(Math.abs(mobileLayout.cards[0].y - mobileLayout.cards[1].y) < 2, 'phones show two compact cards per row');
      assert.ok(mobileLayout.cards[2].y > mobileLayout.cards[0].y, 'cards wrap to the next row on phones');
      for (const box of mobileLayout.cards) {
        assert.ok(box.left >= 0 && box.right <= 390.5, 'card fits inside the phone viewport');
        assert.ok(box.width >= 150, 'card uses its half of the compact grid');
      }
      assert.equal(await isVisible('#config-button'), true, 'Configure stays reachable on phones');
      await page.screenshot({ path: path.join(SHOT_DIR, 'dashboard-390.png'), fullPage: true });

      // Mobile edit dialog fits the viewport and remains usable.
      await page.click('#config-button');
      await page.waitForSelector('#section-bar[data-mode="edit"]');
      const overlaps = await card('IT Helpdesk').evaluate((article) => {
        const rect = (selector) => article.querySelector(selector).getBoundingClientRect();
        const grip = rect('.card-drag');
        const trash = rect('.card-delete');
        const chip = rect('.edit-chip');
        const hit = (a, b) => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
        return { trash: hit(grip, trash), chip: hit(grip, chip) };
      });
      assert.deepEqual(overlaps, { trash: false, chip: false }, 'reorder grip clears other card buttons on phones');
      await card('IT Helpdesk').locator('.card-edit-main').click();
      await waitOpen('service-dialog');
      await page.waitForTimeout(450);
      const box = await page.locator('#service-dialog .modal-card').boundingBox();
      assert.ok(box, 'dialog card rendered');
      assert.ok(box.x >= 0 && box.x + box.width <= 390.5, 'dialog fits horizontally at 390');
      assert.ok(box.width <= 368, 'dialog uses compact mobile width');
      assert.ok(box.y >= 0 && box.y + box.height <= 844.5, 'dialog fits vertically at 390');
      const checkbox = await page.locator('#service-dialog .modal-card').evaluate((node) => ({
        scrollable: node.scrollHeight >= node.clientHeight,
        footerButtons: Array.from(node.querySelectorAll('.modal-footer .btn')).map((btn) => btn.getBoundingClientRect().toJSON())
      }));
      for (const button of checkbox.footerButtons) {
        assert.ok(button.left >= box.x - 1 && button.right <= box.x + box.width + 1, 'footer buttons stay inside dialog');
        assert.ok(button.height >= 40, 'footer buttons keep a touch-friendly height');
      }
      await page.screenshot({ path: path.join(SHOT_DIR, 'mobile-edit-dialog.png') });
      await page.keyboard.press('Escape');
      await waitClosed('service-dialog');
      await page.click('#config-button');
      await page.waitForSelector('#section-bar[data-mode="view"]');

      await page.setViewportSize({ width: 1440, height: 1000 });
      await page.waitForTimeout(350);
      assert.ok((await overflow()) <= 1, 'desktop layout restored without overflow');
    });

    /* ------------------------------------------------------------------- */
    await step('delete flow confirms, cancels, works from the edit dialog and reaches the empty state', async () => {
      await page.click('#config-button');
      await page.waitForSelector('#section-bar[data-mode="edit"]');

      // Trash button opens confirmation with safe default focus; cancel keeps the card.
      await card('Expense Reports').locator('.card-delete').click();
      await waitOpen('delete-dialog');
      await page.waitForFunction(() => document.activeElement && document.activeElement.id === 'delete-cancel-button');
      assert.ok((await text(page.locator('#delete-dialog-desc'))).includes(`\u201cExpense Reports\u201d`));
      assert.equal(await text(page.locator('#delete-confirm-label')), 'Delete service');
      await page.click('#delete-cancel-button');
      await waitClosed('delete-dialog');
      assert.equal(await card('Expense Reports').count(), 1, 'card kept after cancel');
      assert.equal(await page.locator('#service-grid > .service-card').count(), 5);

      // Delete button inside the edit dialog hands over to the confirmation dialog.
      await card('Team Handbook').locator('.card-edit-main').click();
      await waitOpen('service-dialog');
      assert.equal(await page.inputValue('#service-name'), 'Team Handbook');
      await page.click('#service-delete-button');
      await waitClosed('service-dialog');
      await waitOpen('delete-dialog');
      await page.waitForFunction(() => document.activeElement && document.activeElement.id === 'delete-cancel-button');
      assert.equal(await text(page.locator('#delete-service-name')), `\u201cTeam Handbook\u201d`);
      await page.click('#delete-confirm-button');
      await waitClosed('delete-dialog');
      assert.equal(await lastToast(), `Deleted ${quote('Team Handbook')}.`);
      assert.equal(await card('Team Handbook').count(), 0);
      assert.equal(await text(page.locator('#service-count')), '4 services');
      await page.waitForFunction(() => document.activeElement && document.activeElement.id === 'add-service-button');
      await clearToasts();

      // Remove the rest through each card's trash button.
      for (const title of ['IT Helpdesk', 'Password & Access', 'Network & Systems', 'Expense Reports']) {
        await deleteCardByTrash(title);
      }
      assert.equal(await page.locator('#service-grid > .service-card').count(), 0);
      assert.equal(await page.locator('#service-grid .add-card').count(), 1, 'edit mode keeps the add tile');
      assert.equal(await text(page.locator('#service-count')), '0 services');

      // Leaving edit mode reveals the empty state.
      await page.click('#config-button');
      await page.waitForSelector('#section-bar[data-mode="view"]');
      assert.equal(await page.locator('#service-grid').isVisible(), false);
      assert.equal(await isVisible('#empty-state'), true);
      assert.ok((await text(page.locator('#empty-state h3'))).length > 0);
      assert.equal(await text(page.locator('#service-count')), '0 services');
      await page.waitForTimeout(250);
      await page.screenshot({ path: path.join(SHOT_DIR, 'dashboard-empty-1440.png'), fullPage: true });

      const apiEmpty = await page.evaluate(() => fetch('/api/services').then((res) => res.json()));
      assert.equal(apiEmpty.services.length, 0);

      // Recover from the empty state.
      await page.click('#empty-add-button');
      await waitOpen('service-dialog');
      assert.equal(await text(page.locator('#service-dialog-title')), 'Add a service');
      assert.equal(await page.getAttribute('#section-bar', 'data-mode'), 'edit');
      await page.fill('#service-name', 'Knowledge Base');
      await page.fill('#service-address', '/services/knowledge-base');
      assert.equal(await page.getAttribute('#icon-picker .icon-option[data-icon="book"]', 'aria-checked'), 'true');
      await page.click('#service-submit-button');
      await waitClosed('service-dialog');
      assert.equal(await lastToast(), `Added ${quote('Knowledge Base')} to your portal.`);
      await clearToasts();
      assert.equal(await card('Knowledge Base').count(), 1);

      await page.click('#config-button');
      await page.waitForSelector('#section-bar[data-mode="view"]');
      assert.equal(await card('Knowledge Base').evaluate((node) => node.tagName), 'A');
      assert.equal(await card('Knowledge Base').getAttribute('href'), '/services/knowledge-base');
      assert.equal(await isVisible('#empty-state'), false);

      // Empty-then-repopulated state survives a restart of the server process.
      await page.reload({ waitUntil: 'networkidle' });
      await waitForCards(1);
      assert.equal(await text(card('Knowledge Base').locator('.card-address-text')), '/services/knowledge-base');
      server.kill();
      await new Promise((resolve) => {
        const timer = setTimeout(resolve, 3000);
        server.once('exit', () => {
          clearTimeout(timer);
          resolve();
        });
      });
      server = await startServer();
      await page.reload({ waitUntil: 'networkidle' });
      await waitForCards(1);
      assert.deepEqual(await cardTitles(), ['Knowledge Base'], 'no reseed after restart and no lost service');
      assert.equal(await text(page.locator('#portal-status-text')), 'Catalog online');
      const restarted = await page.evaluate(() =>
        fetch('/api/health').then((res) => res.json()).then((health) => ({ ...health, services: null })).catch(() => null)
      );
      assert.equal(restarted.status, 'ok');
    });

    /* ------------------------------------------------------------------- */
    await step('no console errors, failed requests or unexpected HTTP errors occurred', async () => {
      assert.deepEqual(consoleErrors, [], 'console errors: ' + consoleErrors.join(' | '));
      assert.equal(expectedConsoleNoise.length, 1, 'only the intentional duplicate-name 409 reached the console');
      assert.deepEqual(requestFailures, [], 'failed requests: ' + requestFailures.join(' | '));
      assert.deepEqual(unexpectedHttpErrors, [], 'unexpected HTTP errors: ' + unexpectedHttpErrors.join(' | '));
    });

    console.log(`\n${consoleChecks.length} end-to-end checks passed.`);
  } catch (error) {
    try {
      await page.screenshot({ path: path.join(SHOT_DIR, 'failure.png'), fullPage: true });
      console.error('\nSaved failure screenshot to tests/shots/failure.png');
    } catch (screenshotError) {
      console.error('Could not save failure screenshot: ' + screenshotError.message);
    }
    if (consoleErrors.length) console.error('Console errors:', consoleErrors);
    if (requestFailures.length) console.error('Failed requests:', requestFailures);
    if (unexpectedHttpErrors.length) console.error('Unexpected HTTP errors:', unexpectedHttpErrors);
    process.exitCode = 1;
  } finally {
    await browser.close().catch(() => {});
    if (server && server.exitCode === null) {
      server.kill();
      await new Promise((resolve) => {
        const timer = setTimeout(resolve, 2000);
        server.once('exit', () => {
          clearTimeout(timer);
          resolve();
        });
      });
    }
    try {
      rmSync(WORK_DIR, { recursive: true, force: true });
    } catch {
      /* Windows may hold the SQLite file briefly; temp dir cleanup is best-effort. */
    }
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
