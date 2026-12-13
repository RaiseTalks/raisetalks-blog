// Pure helpers and the contest constants of the mascot-contest function (no network, no database), so they can
// be tested on their own: `deno test supabase/functions/mascot-contest/`.

/**
 * The two closing moments, enforced here whatever the page shows. They must match `contest.dates` in
 * src/content/marketing/mascotContest.ts. All contest times are Dubai time (GMT+4, no clock change).
 */
export const ENTRIES_CLOSE = Date.parse('2027-01-14T19:59:59Z'); // Thursday 14 January 2027, 23:59 Dubai
export const VOTING_CLOSE = Date.parse('2027-01-26T19:59:59Z'); //  Tuesday 26 January 2027, 23:59 Dubai

export const LIMITS = {
  designerName: 100,
  country: 60,
  mascotName: 30,
  personality: 140,
  url: 500,
  email: 254,
  imageBytes: 5 * 1024 * 1024,
  entriesPerDesigner: 2,
};

/** Accepted artwork types and the extension each is stored under. */
export const IMAGE_TYPES: Record<string, string> = { 'image/png': 'png', 'image/jpeg': 'jpg' };

/** The entry's public post must be on one of these (twitter.com links still resolve to X). */
export const POST_HOSTS = ['linkedin.com', 'instagram.com', 'x.com', 'twitter.com'];

/** Throwaway inboxes: one person could vote many times through them, so they cannot vote. */
const DISPOSABLE_DOMAINS = new Set([
  'mailinator.com', 'guerrillamail.com', 'guerrillamail.net', 'guerrillamail.org', 'sharklasers.com', 'grr.la',
  '10minutemail.com', '10minutemail.net', 'tempmail.com', 'temp-mail.org', 'temp-mail.io', 'tempmailo.com',
  'yopmail.com', 'yopmail.net', 'trashmail.com', 'getnada.com', 'nada.email', 'dispostable.com', 'maildrop.cc',
  'throwawaymail.com', 'fakeinbox.com', 'mintemail.com', 'mohmal.com', 'emailondeck.com', 'moakt.com',
  'mailnesia.com', 'tempail.com', 'tmpmail.org', 'tmpmail.net', 'spamgourmet.com', 'mytemp.email', 'burnermail.io',
]);

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Trimmed, lower-cased email, or '' when it is not a plausible address. */
export function cleanEmail(value: unknown): string {
  if (typeof value !== 'string') return '';
  const email = value.trim().toLowerCase();
  return email.length <= LIMITS.email && EMAIL_RE.test(email) ? email : '';
}

/**
 * One person, one key: drops a +tag everywhere and the dots of a Gmail address (Gmail ignores both), and folds
 * googlemail.com into gmail.com. Only used for the vote hash; the confirmation goes to the address as typed.
 */
export function normaliseEmail(email: string): string {
  const at = email.lastIndexOf('@');
  let local = email.slice(0, at).split('+')[0];
  let domain = email.slice(at + 1);
  if (domain === 'googlemail.com') domain = 'gmail.com';
  if (domain === 'gmail.com') local = local.replace(/\./g, '');
  return `${local}@${domain}`;
}

export function isDisposable(email: string): boolean {
  return DISPOSABLE_DOMAINS.has(email.slice(email.lastIndexOf('@') + 1));
}

export function isHttpUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' || url.protocol === 'http:';
  } catch {
    return false;
  }
}

export function isPostUrl(value: string): boolean {
  if (!isHttpUrl(value)) return false;
  const host = new URL(value).hostname.toLowerCase();
  return POST_HOSTS.some((h) => host === h || host.endsWith(`.${h}`));
}

/** Path the function itself issued for an upload: entries/<uuid>.<png|jpg>. */
export function isImagePath(value: string): boolean {
  return /^entries\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(png|jpg)$/.test(value);
}

/** "Pixel the Fox" -> "pixel-the-fox-3fa9": the entry's address in its vote link. */
export function slugify(name: string, suffix: string): string {
  const base = name
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40)
    .replace(/-+$/, '');
  return `${base || 'mascot'}-${suffix}`;
}

export function randomHex(bytes: number): string {
  const buf = new Uint8Array(bytes);
  crypto.getRandomValues(buf);
  return Array.from(buf, (b) => b.toString(16).padStart(2, '0')).join('');
}

export async function sha256Hex(text: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
}

/** The stored voter key: peppered, so the table alone cannot be matched against a list of addresses. */
export function voterHash(pepper: string, email: string): Promise<string> {
  return sha256Hex(`${pepper}:${normaliseEmail(email)}`);
}

export type Phase = 'entries' | 'voting' | 'closed';

export function phaseAt(now: number): Phase {
  if (now <= ENTRIES_CLOSE) return 'entries';
  if (now <= VOTING_CLOSE) return 'voting';
  return 'closed';
}

/** Trimmed string within `max` characters, or null when missing, not a string or too long. */
export function field(value: unknown, max: number, required = true): string | null {
  if (typeof value !== 'string') return required ? null : '';
  const text = value.trim();
  if (text.length > max) return null;
  if (required && !text) return null;
  return text;
}
