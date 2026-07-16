const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isValidEmail(email) {
  return typeof email === 'string' && EMAIL_PATTERN.test(email.trim());
}

// Forwards an email to the Google Apps Script webhook that appends it to a
// Sheet. Returns a result object rather than throwing on "expected" failure
// modes (missing/placeholder URL) so the caller can return a clear
// diagnosis instead of a generic message. A non-2xx response from the
// webhook itself throws with the real status + response body attached, so
// the route handler's catch-all can surface exactly what Google said wrong
// instead of a vague "webhook failed".
export async function registerBeta(email, rawWebhookUrl) {
  const webhookUrl = typeof rawWebhookUrl === 'string' ? rawWebhookUrl.trim() : '';

  // Treat an unset OR still-placeholder URL (e.g. left as "YOUR_SCRIPT_URL")
  // the same way: not configured yet. This is what makes local dev, and any
  // deploy made before the real webhook URL is added to the Cloudflare
  // dashboard, still work end-to-end without erroring.
  if (!webhookUrl || webhookUrl.includes('YOUR_')) {
    console.warn('[register-beta] GOOGLE_SHEET_WEBHOOK_URL is not configured - returning a mock success response.');
    return {
      success: true,
      mock: true,
      warning: 'Webhook URL nije podešen na Cloudflare-u. Simuliram uspešnu registraciju.',
    };
  }

  // Google Apps Script Web Apps respond with a 302 redirect to the actual
  // content. `redirect: 'follow'` is fetch's default, but it's spelled out
  // explicitly here since silently relying on the default is exactly the
  // kind of thing that's easy to break by accident later.
  const response = await fetch(webhookUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email }),
    redirect: 'follow',
  });

  if (!response.ok) {
    const errorText = await response.text().catch(() => '');
    throw new Error(`Google Sheets webhook returned HTTP ${response.status}: ${errorText.slice(0, 300)}`);
  }

  // Apps Script sometimes replies with plain text ("OK") instead of JSON
  // even on a genuine success - don't treat that as a failure.
  try {
    return await response.json();
  } catch {
    return { success: true };
  }
}
