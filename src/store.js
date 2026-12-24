/* SQLite persistence layer built on Node's built-in node:sqlite module. */

import { randomUUID } from 'node:crypto';
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { DEMO_SERVICES } from './catalog.js';

export class ServiceConflictError extends Error {
  constructor(message = 'A service with this name already exists.') {
    super(message);
    this.name = 'ServiceConflictError';
  }
}

export class ReorderError extends Error {
  constructor(message = 'The requested order does not match the current catalog.') {
    super(message);
    this.name = 'ReorderError';
  }
}

const TABLES = `
  CREATE TABLE IF NOT EXISTS meta (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS services (
    id TEXT PRIMARY KEY,
    display_name TEXT NOT NULL COLLATE NOCASE UNIQUE,
    address TEXT NOT NULL,
    icon TEXT NOT NULL,
    theme TEXT NOT NULL,
    position INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );
`;

const SERVICE_COLUMNS = `
  id,
  display_name AS "displayName",
  address,
  icon,
  theme,
  position,
  created_at AS "createdAt",
  updated_at AS "updatedAt"
`;

function mapRow(row) {
  if (!row) return null;
  return {
    id: row.id,
    displayName: row.displayName,
    address: row.address,
    icon: row.icon,
    theme: row.theme,
    position: row.position,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt
  };
}

function isUniqueNameError(error) {
  return Boolean(error && typeof error.message === 'string' && error.message.includes('UNIQUE constraint failed: services.display_name'));
}

/**
 * Open (and if needed create + seed) the SQLite catalog.
 *
 * @param {{ dbPath?: string, seed?: boolean }} options
 */
export function createStore({ dbPath = ':memory:', seed = true } = {}) {
  if (dbPath !== ':memory:') {
    mkdirSync(path.dirname(path.resolve(dbPath)), { recursive: true });
  }

  const db = new DatabaseSync(dbPath);
  let closed = false;

  db.exec('PRAGMA foreign_keys = ON;');
  db.exec('PRAGMA busy_timeout = 5000;');
  if (dbPath !== ':memory:') {
    try {
      db.exec('PRAGMA journal_mode = WAL;');
    } catch {
      // WAL is an optimization; the store works fine without it.
    }
  }
  db.exec(TABLES);

  // Databases created before card ordering existed get the column added in place.
  const serviceColumns = db.prepare('PRAGMA table_info(services)').all();
  if (!serviceColumns.some((column) => column.name === 'position')) {
    db.exec('ALTER TABLE services ADD COLUMN position INTEGER NOT NULL DEFAULT 0;');
  }
  db.exec('CREATE INDEX IF NOT EXISTS idx_services_position ON services (position, created_at, id);');

  const statements = {
    list: db.prepare(`SELECT ${SERVICE_COLUMNS} FROM services ORDER BY position ASC, created_at ASC, id ASC`),
    byId: db.prepare(`SELECT ${SERVICE_COLUMNS} FROM services WHERE id = ?`),
    ids: db.prepare('SELECT id FROM services'),
    count: db.prepare('SELECT COUNT(*) AS count FROM services'),
    nextPosition: db.prepare('SELECT COALESCE(MAX(position), -1) + 1 AS next FROM services'),
    setPosition: db.prepare('UPDATE services SET position = ? WHERE id = ?'),
    insert: db.prepare(`
      INSERT INTO services (id, display_name, address, icon, theme, position, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `),
    update: db.prepare(`
      UPDATE services
      SET display_name = ?, address = ?, icon = ?, theme = ?, updated_at = ?
      WHERE id = ?
    `),
    remove: db.prepare('DELETE FROM services WHERE id = ?'),
    nameConflict: db.prepare(`
      SELECT id FROM services
      WHERE display_name = ? COLLATE NOCASE AND id <> ?
      LIMIT 1
    `),
    getMeta: db.prepare('SELECT value FROM meta WHERE key = ?'),
    setMeta: db.prepare(`
      INSERT INTO meta (key, value) VALUES (?, ?)
      ON CONFLICT(key) DO UPDATE SET value = excluded.value
    `)
  };

  function seedIfNeeded() {
    if (!seed) return;

    const seeded = statements.getMeta.get('seeded');
    if (seeded) return;

    db.exec('BEGIN IMMEDIATE');
    try {
      const again = statements.getMeta.get('seeded');
      if (!again) {
        const { count } = statements.count.get();
        if (count === 0) {
          const now = new Date().toISOString();
          DEMO_SERVICES.forEach((demo, index) => {
            statements.insert.run(
              demo.id,
              demo.displayName,
              demo.address,
              demo.icon,
              demo.theme,
              index,
              now,
              now
            );
          });
        }
        statements.setMeta.run('seeded', new Date().toISOString());
        statements.setMeta.run('schema_version', '1');
      }
      db.exec('COMMIT');
    } catch (error) {
      db.exec('ROLLBACK');
      throw error;
    }
  }

  seedIfNeeded();

  function listServices() {
    return statements.list.all().map(mapRow);
  }

  function getService(id) {
    return mapRow(statements.byId.get(id));
  }

  function countServices() {
    return statements.count.get().count;
  }

  function createService({ displayName, address, icon, theme }) {
    const conflict = statements.nameConflict.get(displayName, '');
    if (conflict) throw new ServiceConflictError();

    const now = new Date().toISOString();
    const id = randomUUID();
    const { next } = statements.nextPosition.get();
    try {
      statements.insert.run(id, displayName, address, icon, theme, next, now, now);
    } catch (error) {
      if (isUniqueNameError(error)) throw new ServiceConflictError();
      throw error;
    }
    return getService(id);
  }

  function updateService(id, { displayName, address, icon, theme }) {
    const existing = statements.byId.get(id);
    if (!existing) return null;

    const conflict = statements.nameConflict.get(displayName, id);
    if (conflict) throw new ServiceConflictError();

    const now = new Date().toISOString();
    try {
      statements.update.run(displayName, address, icon, theme, now, id);
    } catch (error) {
      if (isUniqueNameError(error)) throw new ServiceConflictError();
      throw error;
    }
    return getService(id);
  }

  function deleteService(id) {
    const result = statements.remove.run(id);
    return Number(result.changes) > 0;
  }

  function listServiceIds() {
    return statements.ids.all().map((row) => row.id);
  }

  function reorderServices(orderedIds) {
    if (!Array.isArray(orderedIds)) throw new ReorderError();

    const currentIds = listServiceIds();
    if (orderedIds.length !== currentIds.length) throw new ReorderError();

    const knownIds = new Set(currentIds);
    const seenIds = new Set();
    for (const id of orderedIds) {
      if (typeof id !== 'string' || !knownIds.has(id) || seenIds.has(id)) throw new ReorderError();
      seenIds.add(id);
    }

    db.exec('BEGIN IMMEDIATE');
    try {
      const freshIds = listServiceIds();
      if (freshIds.length !== orderedIds.length || freshIds.some((id) => !seenIds.has(id))) {
        throw new ReorderError();
      }
      orderedIds.forEach((id, index) => statements.setPosition.run(index, id));
      db.exec('COMMIT');
    } catch (error) {
      db.exec('ROLLBACK');
      throw error;
    }

    return listServices();
  }

  function close() {
    if (closed) return;
    closed = true;
    db.close();
  }

  return {
    dbPath,
    listServices,
    listServiceIds,
    getService,
    countServices,
    createService,
    updateService,
    deleteService,
    reorderServices,
    close
  };
}
