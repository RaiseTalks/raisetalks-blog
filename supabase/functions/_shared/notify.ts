// Shared outbound helpers for Supabase Edge Functions: Resend (email) and Telegram (team chat).
// Same requests as newsletter-subscribe and feature-request make inline; mascot-contest is the first function
// to import them from here. The two older functions can switch to this file the next time they are redeployed.

/**
 * Escape HTML special characters to prevent injection in Telegram HTML messages and HTML emails.
 */
export function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/** POST to the Resend API. Throws when Resend refuses the request. */
export async function sendResendRequest(
  apiKey: string,
  payload: Record<string, unknown>,
  path = '/emails',
): Promise<void> {
  const response = await fetch(`https://api.resend.com${path}`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const error = await response.text();
    console.error('Resend send error:', error);
    throw new Error('Failed to send email via Resend');
  }
}

/** Send an HTML message to the team Telegram chat. Returns the raw response. */
export function sendToTelegram(
  botToken: string,
  chatId: string,
  message: string,
): Promise<Response> {
  return fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      chat_id: chatId,
      text: message,
      parse_mode: 'HTML',
      disable_web_page_preview: true,
    }),
  });
}
