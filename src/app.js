/* Express application for Mummi Service Portal. */

import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { createStore, ReorderError, ServiceConflictError } from './store.js';
import { validateReorderInput, validateServiceInput } from './validation.js';

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PUBLIC_DIR = path.join(ROOT_DIR, 'public');
const DEFAULT_DB_PATH = path.join(ROOT_DIR, 'data', 'mummi.db');
const APP_STARTED_AT = Date.now();

const CSP = [
  "default-src 'self'",
  "img-src 'self' data:",
  "font-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "script-src 'self'",
  "connect-src 'self'",
  "base-uri 'none'",
  "form-action 'self'",
  "frame-ancestors 'none'"
].join('; ');

function fail(res, status, code, message, fields) {
  const error = { code, message };
  if (fields && Object.keys(fields).length > 0) error.fields = fields;
  return res.status(status).json({ error });
}

function duplicateFailure(res, displayName) {
  const message = `A service named “${displayName}” already exists. Try a different name.`;
  return fail(res, 409, 'DUPLICATE_NAME', message, { displayName: 'Choose a different Display Name.' });
}

/**
 * Build the Express application.
 *
 * @param {{ dbPath?: string, seed?: boolean }} options
 */
export function createApp({ dbPath = process.env.MUMMI_DB_PATH || DEFAULT_DB_PATH, seed = true } = {}) {
  const store = createStore({ dbPath, seed });
  const app = express();

  app.disable('x-powered-by');

  app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=()');
    res.setHeader('Content-Security-Policy', CSP);
    next();
  });

  app.use('/api', (req, res, next) => {
    res.setHeader('Cache-Control', 'no-store');
    next();
  });

  app.use(express.json({ limit: '32kb', type: ['application/json', 'application/*+json'] }));

  // Writes must be JSON. Requests that omit the header entirely fall through to
  // validation so a helpful "send a JSON object" error is returned instead.
  app.use('/api', (req, res, next) => {
    if (!['POST', 'PUT', 'PATCH'].includes(req.method)) return next();
    if (!req.headers['content-type']) return next();
    if (req.is(['application/json', 'application/*+json'])) return next();
    return fail(res, 415, 'UNSUPPORTED_MEDIA_TYPE', 'Send the request body as application/json.');
  });

  /* ------------------------------- API ------------------------------- */

  app.get('/api/health', (req, res) => {
    res.json({
      status: 'ok',
      database: 'connected',
      storage: 'sqlite',
      serviceCount: store.countServices(),
      uptimeSeconds: Math.round((Date.now() - APP_STARTED_AT) / 1000),
      timestamp: new Date().toISOString()
    });
  });

  app.get('/api/services', (req, res) => {
    const services = store.listServices();
    res.json({ services, count: services.length });
  });

  app.put('/api/services/order', (req, res) => {
    const result = validateReorderInput(req.body, store.listServiceIds());
    if (!result.ok) {
      return fail(res, 422, 'VALIDATION_ERROR', 'Please check the requested order.', result.errors);
    }
    try {
      const services = store.reorderServices(result.value);
      return res.json({ services, count: services.length });
    } catch (error) {
      if (error instanceof ReorderError) {
        return fail(res, 409, 'ORDER_CONFLICT', 'The catalog changed while you were reordering. Refresh and try again.');
      }
      throw error;
    }
  });

  app.get('/api/services/:id', (req, res) => {
    const service = store.getService(req.params.id);
    if (!service) return fail(res, 404, 'NOT_FOUND', 'Service not found.');
    return res.json({ service });
  });

  app.post('/api/services', (req, res) => {
    const result = validateServiceInput(req.body, { existing: null, requireCore: true });
    if (!result.ok) {
      return fail(res, 422, 'VALIDATION_ERROR', 'Please check the highlighted fields.', result.errors);
    }
    try {
      const service = store.createService(result.value);
      res.status(201).location(`/api/services/${encodeURIComponent(service.id)}`).json({ service });
    } catch (error) {
      if (error instanceof ServiceConflictError) return duplicateFailure(res, result.value.displayName);
      throw error;
    }
    return undefined;
  });

  app.put('/api/services/:id', (req, res) => {
    const existing = store.getService(req.params.id);
    if (!existing) return fail(res, 404, 'NOT_FOUND', 'Service not found.');

    const result = validateServiceInput(req.body, { existing: null, requireCore: true });
    if (!result.ok) {
      return fail(res, 422, 'VALIDATION_ERROR', 'Please check the highlighted fields.', result.errors);
    }
    try {
      const service = store.updateService(existing.id, result.value);
      return res.json({ service });
    } catch (error) {
      if (error instanceof ServiceConflictError) return duplicateFailure(res, result.value.displayName);
      throw error;
    }
  });

  app.patch('/api/services/:id', (req, res) => {
    const existing = store.getService(req.params.id);
    if (!existing) return fail(res, 404, 'NOT_FOUND', 'Service not found.');

    const result = validateServiceInput(req.body, { existing, requireCore: false });
    if (!result.ok) {
      return fail(res, 422, 'VALIDATION_ERROR', 'Please check the highlighted fields.', result.errors);
    }
    try {
      const service = store.updateService(existing.id, result.value);
      return res.json({ service });
    } catch (error) {
      if (error instanceof ServiceConflictError) return duplicateFailure(res, result.value.displayName);
      throw error;
    }
  });

  app.delete('/api/services/:id', (req, res) => {
    const deleted = store.deleteService(req.params.id);
    if (!deleted) return fail(res, 404, 'NOT_FOUND', 'Service not found.');
    return res.status(204).end();
  });

  app.use('/api', (req, res) => fail(res, 404, 'ENDPOINT_NOT_FOUND', 'API endpoint not found.'));

  /* --------------------------- Static + pages --------------------------- */

  app.use(
    express.static(PUBLIC_DIR, {
      index: 'index.html',
      etag: true,
      lastModified: true,
      setHeaders(res, filePath) {
        if (/\.(html|css|js|svg)$/i.test(filePath)) {
          res.setHeader('Cache-Control', 'no-cache');
        } else if (/\.woff2$/i.test(filePath)) {
          res.setHeader('Cache-Control', 'public, max-age=604800');
        }
      }
    })
  );

  // Every /services/:slug route renders the service landing page shell. Known demo
  // destinations get rich built-in content; unknown paths get a helpful fallback.
  app.get('/services/:slug', (req, res) => {
    res.setHeader('Cache-Control', 'no-cache');
    res.sendFile(path.join(PUBLIC_DIR, 'service.html'));
  });

  app.use((req, res) => {
    if (req.method === 'GET' && req.accepts('html')) {
      return res.status(404).sendFile(path.join(PUBLIC_DIR, '404.html'));
    }
    return res.status(404).type('text/plain').send('Not found');
  });

  /* ----------------------------- Errors ----------------------------- */

  // eslint-disable-next-line no-unused-vars
  app.use((error, req, res, next) => {
    if (error && error.type === 'entity.parse.failed') {
      return fail(res, 400, 'INVALID_JSON', 'Request body must be valid JSON.');
    }
    if (error && error.type === 'entity.too.large') {
      return fail(res, 413, 'PAYLOAD_TOO_LARGE', 'Request body is too large.');
    }
    if (error && error.status === 415) {
      return fail(res, 415, 'UNSUPPORTED_MEDIA_TYPE', 'Send the request body as application/json.');
    }
    console.error('[mummi] Unhandled request error:', error);
    return fail(res, 500, 'INTERNAL_ERROR', 'Something went wrong on our side. Please try again.');
  });

  return {
    app,
    store,
    close() {
      store.close();
    }
  };
}

export { PUBLIC_DIR, DEFAULT_DB_PATH };
