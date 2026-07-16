import { isValidEmail, registerBeta } from './_lib/registerBeta.js';

function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

export async function onRequestPost(context) {
  // Single global try/catch around the entire handler: every failure mode
  // (malformed JSON body, missing email, webhook down, an unexpected
  // exception) returns a JSON Response instead of letting an unhandled
  // exception surface as a bare platform-level error with no explanation.
  try {
    const { request, env } = context;

    const body = await request.json();
    const email = typeof body?.email === 'string' ? body.email.trim() : '';

    if (!email) {
      return jsonResponse({ success: false, error: 'E-mail adresa je obavezna.' }, 400);
    }

    if (!isValidEmail(email)) {
      return jsonResponse({ success: false, error: 'Unesite ispravnu email adresu.' }, 400);
    }

    // GOOGLE_SHEET_WEBHOOK_URL is set as a Cloudflare Pages environment
    // variable in the dashboard (Settings -> Environment variables), not
    // committed anywhere in this repo.
    const result = await registerBeta(email, env.GOOGLE_SHEET_WEBHOOK_URL);
    return jsonResponse(result);
  } catch (error) {
    console.error('Crash in register-beta function:', error);
    return jsonResponse({ success: false, error: `Server Error: ${error.message || error.toString()}` }, 500);
  }
}
