import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { sliceHistoryForTier } from './functions/api/_lib/historySlicer.js';
import { isValidEmail, registerBeta } from './functions/api/_lib/registerBeta.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_FILE = path.join(__dirname, 'data', 'lotoHistory.json');

// Both dev middlewares below mirror functions/api/*.js so `npm run dev`
// behaves like the real Cloudflare Pages Functions without requiring
// `wrangler pages dev` for local testing. They share the same pure
// business logic (functions/api/_lib/*) as the real functions - only the
// HTTP plumbing (Connect middleware vs. onRequest*) differs.

function loadHistory() {
  return JSON.parse(readFileSync(DATA_FILE, 'utf-8'));
}

function historyApiDevMiddleware() {
  return {
    name: 'history-api-dev-middleware',
    configureServer(server) {
      server.middlewares.use('/api/history', (req, res) => {
        if (req.method !== 'GET') {
          res.statusCode = 405;
          res.end();
          return;
        }

        try {
          const tierHeader = String(req.headers['x-user-tier'] || '').toLowerCase();
          const payload = sliceHistoryForTier(loadHistory(), tierHeader);

          res.setHeader('Content-Type', 'application/json');
          res.setHeader('Cache-Control', 'no-store');
          res.end(JSON.stringify(payload));
        } catch (err) {
          console.error('Failed to load official draw history:', err);
          res.statusCode = 500;
          res.end(JSON.stringify({ error: 'Failed to load history' }));
        }
      });
    },
  };
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
    });
    req.on('end', () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch (err) {
        reject(err);
      }
    });
    req.on('error', reject);
  });
}

// Mirrors functions/api/register-beta.js's single global try/catch: every
// failure mode returns a JSON body describing what went wrong instead of a
// bare error. GOOGLE_SHEET_WEBHOOK_URL is read from the local process env
// here (e.g. a .env file loaded via a tool like dotenv, or set in the
// shell) - unset by default locally, which triggers the same mock-success
// fallback as an unconfigured Cloudflare Pages deployment.
function registerBetaApiDevMiddleware() {
  return {
    name: 'register-beta-api-dev-middleware',
    configureServer(server) {
      server.middlewares.use('/api/register-beta', async (req, res) => {
        if (req.method !== 'POST') {
          res.statusCode = 405;
          res.end();
          return;
        }

        res.setHeader('Content-Type', 'application/json');

        try {
          const body = await readJsonBody(req);
          const email = typeof body?.email === 'string' ? body.email.trim() : '';

          if (!email) {
            res.statusCode = 400;
            res.end(JSON.stringify({ success: false, error: 'E-mail adresa je obavezna.' }));
            return;
          }

          if (!isValidEmail(email)) {
            res.statusCode = 400;
            res.end(JSON.stringify({ success: false, error: 'Unesite ispravnu email adresu.' }));
            return;
          }

          const result = await registerBeta(email, process.env.GOOGLE_SHEET_WEBHOOK_URL);
          res.end(JSON.stringify(result));
        } catch (error) {
          console.error('Crash in register-beta dev middleware:', error);
          res.statusCode = 500;
          res.end(JSON.stringify({ success: false, error: `Server Error: ${error.message || error.toString()}` }));
        }
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), historyApiDevMiddleware(), registerBetaApiDevMiddleware()],
});
