const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isValidEmail(email) {
  return typeof email === 'string' && EMAIL_PATTERN.test(email.trim());
}

// Forwards an email to the Google Apps Script webhook that appends it to a
// Sheet. If GOOGLE_SHEET_WEBHOOK_URL isn't set (e.g. it hasn't been added
// to the Cloudflare Pages dashboard yet, or in local dev), falls back to a
// mock success so the signup flow can still be built/tested end-to-end
// without a real webhook wired up.
export async function registerBeta(email, webhookUrl) {
  if (!webhookUrl) {
    console.warn('[register-beta] GOOGLE_SHEET_WEBHOOK_URL is not set - returning a mock success response.');
    return { success: true, mock: true };
  }

  const response = await fetch(webhookUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email }),
  });

  if (!response.ok) {
    throw new Error(`Webhook responded with HTTP ${response.status}`);
  }

  return { success: true };
}
