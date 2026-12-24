/* Entry point for Mummi Service Portal. */

import { createApp, DEFAULT_DB_PATH } from './src/app.js';

const port = Number(process.env.PORT) || 3000;
const host = process.env.HOST || '127.0.0.1';
const dbPath = process.env.MUMMI_DB_PATH || DEFAULT_DB_PATH;

const { app, close } = createApp({ dbPath });

const server = app.listen(port, host, () => {
  console.log(`Mummi Service Portal running at http://${host}:${port}`);
  console.log(`SQLite catalog: ${dbPath}`);
});

server.on('error', (error) => {
  if (error.code === 'EADDRINUSE') {
    console.error(`Port ${port} is already in use. Set PORT to a free port and try again.`);
  } else {
    console.error('[mummi] Server error:', error);
  }
  process.exit(1);
});

let shuttingDown = false;
function shutdown(signal) {
  if (shuttingDown) return;
  shuttingDown = true;
  server.close(() => {
    close();
    process.exit(0);
  });
  // Do not let a slow keep-alive connection hang shutdown forever.
  setTimeout(() => {
    close();
    process.exit(0);
  }, 3000).unref();
  if (signal) console.log(`\n[mummi] ${signal} received, shutting down.`);
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
