import { isValidEmail, registerBeta } from './_lib/registerBeta.js';

function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

export async function onRequestPost(context) {
  const { request, env } = context;

  let email = '';
  try {
    const body = await request.json();
    email = typeof body?.email === 'string' ? body.email.trim() : '';
  } catch {
    return jsonResponse({ success: false, error: 'invalid_body' }, 400);
  }

  if (!isValidEmail(email)) {
    return jsonResponse({ success: false, error: 'invalid_email' }, 400);
  }

  try {
    // GOOGLE_SHEET_WEBHOOK_URL is set as a Cloudflare Pages environment
    // variable in the dashboard (Settings -> Environment variables), not
    // committed anywhere in this repo.
    const result = await registerBeta(email, env.GOOGLE_SHEET_WEBHOOK_URL);
    return jsonResponse(result);
  } catch (err) {
    console.error('Failed to forward email to Google Sheet webhook:', err);
    return jsonResponse({ success: false, error: 'webhook_failed' }, 502);
  }
}
