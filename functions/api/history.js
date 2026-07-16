import { getHistoryPayload } from './_lib/getHistoryPayload.js';

// Cloudflare Pages Functions dispatch by HTTP method via named exports
// (onRequestGet, onRequestPost, ...) instead of a single handler that
// checks request.method - other methods get a 405 automatically.
export async function onRequestGet(context) {
  const tierHeader = (context.request.headers.get('x-user-tier') || '').toLowerCase();
  const payload = getHistoryPayload(tierHeader);

  return new Response(JSON.stringify(payload), {
    status: 200,
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-store',
    },
  });
}
