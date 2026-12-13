// Supabase Edge Function for the RaiseTalks Mascot Contest (raisetalks.com/mascot-contest).
// One function, five actions (POST JSON with `action`):
//   list        approved entries with their confirmed vote counts (public read)
//   upload-url  a signed upload URL for one artwork file (step 1 of an entry)
//   submit      files the entry as `pending` and tells the team on Telegram (step 2)
//   vote        emails a confirmation link; nothing counts yet
//   confirm     the link was clicked and confirmed on the page: the vote counts
// Data: tables mascot_entries and mascot_votes, view mascot_gallery, storage bucket mascot-contest
// (supabase/migrations/20261213120000_mascot_contest.sql). The function works with the service role; the tables
// have row-level security and no public policies, so nothing else can read or write them.
// Voters: only a peppered SHA-256 hash of the normalised email is stored, never the address.
// Errors carry a `code` the page maps to its own copy (src/content/marketing/mascotContest.ts, gallery.errors).
// Deploy steps, secrets and the moderation SQL: docs/mascot-contest.md.
// Follow the guide at https://supabase.com/docs/guides/functions

import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient, type SupabaseClient } from 'jsr:@supabase/supabase-js@2';
import { corsHeaders } from '../_shared/cors.ts';
import { checkRateLimit, getClientIp } from '../_shared/rate-limit.ts';
import { escapeHtml, sendResendRequest, sendToTelegram } from '../_shared/notify.ts';
import {
  cleanEmail, ENTRIES_CLOSE, field, IMAGE_TYPES, isDisposable, isHttpUrl, isImagePath, isPostUrl, LIMITS, phaseAt, randomHex,
  sha256Hex, slugify, voterHash, VOTING_CLOSE,
} from './helpers.ts';

const BUCKET = 'mascot-contest';
const PAGE_URL = 'https://raisetalks.com/mascot-contest/';
const FROM_EMAIL = 'RaiseTalks <noreply@raisetalks.com>';

type Body = Record<string, unknown>;
// The contest tables are not in a generated schema type, so rows are read as plain records.
// deno-lint-ignore no-explicit-any
type Db = SupabaseClient<any, 'public', any>;

function json(body: unknown, status: number, extra: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...extra },
  });
}

/** An error the page can explain: `code` picks its message there. */
function fail(code: string, error: string, status: number): Response {
  return json({ error, code }, status);
}

/** Honeypot and form timing, as in the other form functions. */
function botCheck(body: Body, minElapsedMs: number): 'honeypot' | 'timing' | null {
  if (body.website) return 'honeypot';
  const loadedAt = typeof body._formLoadedAt === 'number' ? body._formLoadedAt : 0;
  if (!loadedAt) return 'timing';
  const elapsed = Date.now() - loadedAt;
  return elapsed < minElapsedMs || elapsed > 86400000 ? 'timing' : null;
}

/** Dual-key limit (5 an hour per email key, 10 per IP), counted per action so the actions do not eat each other's allowance. */
function rateLimited(action: string, key: string, req: Request): Response | null {
  const result = checkRateLimit(`${action}:${key}`, `${action}:${getClientIp(req)}`);
  if (result.allowed) return null;
  return json(
    { error: 'Too many requests. Please try again later.', code: 'rate_limited' },
    429,
    result.retryAfter ? { 'Retry-After': String(result.retryAfter) } : {},
  );
}

function publicUrl(supabaseUrl: string, path: string): string {
  return `${supabaseUrl}/storage/v1/object/public/${BUCKET}/${path}`;
}

/** Entries a designer already has in review or in the gallery (rejected ones do not count). */
async function entryCount(db: Db, email: string): Promise<number> {
  const { count, error } = await db
    .from('mascot_entries')
    .select('id', { count: 'exact', head: true })
    .eq('designer_email', email)
    .neq('status', 'rejected');
  if (error) throw error;
  return count ?? 0;
}

/* ------------------------------------------------------------------ list */

async function list(db: Db, supabaseUrl: string): Promise<Response> {
  const { data, error } = await db
    .from('mascot_gallery')
    .select('id, slug, mascot_name, personality, designer_name, post_url, image_path, votes, created_at')
    .order('votes', { ascending: false })
    .order('created_at', { ascending: true });
  if (error) throw error;
  const entries = (data ?? []).map((e) => ({
    id: e.id,
    slug: e.slug,
    mascot_name: e.mascot_name,
    personality: e.personality,
    designer_name: e.designer_name,
    post_url: e.post_url,
    image_url: publicUrl(supabaseUrl, e.image_path),
    votes: e.votes,
    created_at: e.created_at,
  }));
  return json({ success: true, phase: phaseAt(Date.now()), entries }, 200);
}

/* ------------------------------------------------------------------ entries */

async function uploadUrl(db: Db, req: Request, body: Body): Promise<Response> {
  const bot = botCheck(body, 3000);
  if (bot === 'honeypot') return json({ success: true }, 200); // fake success, no upload ticket
  if (bot) return fail('generic', 'Invalid submission', 400);
  if (Date.now() > ENTRIES_CLOSE) return fail('entries_closed', 'Entries are closed', 403);

  const email = cleanEmail(body.email);
  if (!email) return fail('email', 'Invalid email address', 400);
  const ext = IMAGE_TYPES[String(body.contentType)];
  const size = Number(body.size);
  if (!ext || !Number.isFinite(size) || size <= 0 || size > LIMITS.imageBytes) {
    return fail('upload_failed', 'The artwork must be a PNG or JPG of up to 5 MB', 400);
  }

  const limited = rateLimited('upload', email, req);
  if (limited) return limited;
  if ((await entryCount(db, email)) >= LIMITS.entriesPerDesigner) {
    return fail('too_many_entries', 'Entry limit reached', 409);
  }

  // The bucket itself enforces the 5 MB limit and the two image types on the upload.
  const path = `entries/${crypto.randomUUID()}.${ext}`;
  const { data, error } = await db.storage.from(BUCKET).createSignedUploadUrl(path);
  if (error || !data) throw error ?? new Error('No signed upload URL');
  return json({ success: true, path, signedUrl: data.signedUrl }, 200);
}

async function submit(db: Db, req: Request, body: Body, supabaseUrl: string): Promise<Response> {
  const bot = botCheck(body, 3000);
  if (bot === 'honeypot') return json({ success: true, slug: '' }, 200);
  if (bot) return fail('generic', 'Invalid submission', 400);
  if (Date.now() > ENTRIES_CLOSE) return fail('entries_closed', 'Entries are closed', 403);

  const email = cleanEmail(body.email);
  if (!email) return fail('email', 'Invalid email address', 400);
  const designerName = field(body.designerName, LIMITS.designerName);
  const country = field(body.country, LIMITS.country);
  const mascotName = field(body.mascotName, LIMITS.mascotName);
  const personality = field(body.personality, LIMITS.personality);
  const postUrl = field(body.postUrl, LIMITS.url);
  const portfolioUrl = field(body.portfolioUrl, LIMITS.url, false);
  const imagePath = field(body.imagePath, 80);
  if (!designerName || !country || !mascotName || !personality || !postUrl || portfolioUrl === null || !imagePath) {
    return fail('generic', 'Missing or too long fields', 400);
  }
  if (!isPostUrl(postUrl)) return fail('generic', 'The post must be on LinkedIn, Instagram or X', 400);
  if (portfolioUrl && !isHttpUrl(portfolioUrl)) return fail('generic', 'Invalid portfolio link', 400);
  if (!isImagePath(imagePath)) return fail('upload_failed', 'Invalid artwork reference', 400);
  if (body.follows !== true || body.original !== true || body.acceptsRules !== true) {
    return fail('generic', 'All three confirmations are required', 400);
  }

  const limited = rateLimited('submit', email, req);
  if (limited) return limited;
  if ((await entryCount(db, email)) >= LIMITS.entriesPerDesigner) {
    return fail('too_many_entries', 'Entry limit reached', 409);
  }

  // The artwork must already be in the bucket (uploaded through the signed URL from `upload-url`).
  const imageUrl = publicUrl(supabaseUrl, imagePath);
  const head = await fetch(imageUrl, { method: 'HEAD' });
  if (!head.ok || Number(head.headers.get('content-length') ?? '0') > LIMITS.imageBytes) {
    return fail('upload_failed', 'The artwork was not uploaded', 400);
  }

  const row = {
    status: 'pending',
    designer_name: designerName,
    designer_email: email,
    country,
    mascot_name: mascotName,
    personality,
    post_url: postUrl,
    portfolio_url: portfolioUrl || null,
    image_path: imagePath,
    consent_follow: true,
    consent_original: true,
    consent_rules: true,
  };
  let slug = '';
  for (let attempt = 0; attempt < 3 && !slug; attempt++) {
    const candidate = slugify(mascotName, randomHex(2));
    const { error } = await db.from('mascot_entries').insert({ ...row, slug: candidate });
    if (!error) slug = candidate;
    else if (error.code !== '23505' || !String(error.message).includes('slug')) {
      // 23505 on image_path: this upload already belongs to an entry (a double submit)
      if (error.code === '23505') return fail('generic', 'This entry was already submitted', 409);
      throw error;
    }
  }
  if (!slug) throw new Error('Could not create a unique slug');

  // Team notification is best-effort: the pending row is the record.
  try {
    const token = Deno.env.get('TELEGRAM_BOT_TOKEN');
    const chat = Deno.env.get('TELEGRAM_CHAT_ID');
    if (token && chat) {
      const message = `
<b>New Mascot Contest entry (pending review)</b>

<b>Mascot:</b> ${escapeHtml(mascotName)}
<b>Personality:</b> ${escapeHtml(personality)}
<b>Designer:</b> ${escapeHtml(designerName)} (${escapeHtml(email)}), ${escapeHtml(country)}
<b>Post:</b> ${escapeHtml(postUrl)}
${portfolioUrl ? `<b>Portfolio:</b> ${escapeHtml(portfolioUrl)}\n` : ''}<b>Artwork:</b> ${escapeHtml(imageUrl)}
<b>Slug:</b> ${escapeHtml(slug)}

---
<i>Approve or reject in Supabase: docs/mascot-contest.md</i>
      `.trim();
      const response = await sendToTelegram(token, chat, message);
      if (!response.ok) console.error('Telegram API error:', await response.text());
    }
  } catch (notifyError) {
    console.error('Failed to notify the team about a new entry:', notifyError);
  }

  return json({ success: true, slug }, 200);
}

/* ------------------------------------------------------------------ voting */

function voteEmailHtml(mascotName: string, link: string): string {
  const name = escapeHtml(mascotName);
  const url = escapeHtml(link);
  return `
<div style="font-family: Arial, sans-serif; font-size: 15px; line-height: 1.5; color: #1a1a1a; max-width: 520px;">
  <p><strong>Confirm your vote for ${name}</strong></p>
  <p>You asked to vote for ${name} in the RaiseTalks Mascot Contest. Your vote counts once you confirm it on the contest page:</p>
  <p><a href="${url}" style="display: inline-block; padding: 12px 18px; background: #0077ff; color: #ffffff; text-decoration: none; border-radius: 8px;">Confirm my vote</a></p>
  <p>Or open this link: <a href="${url}">${url}</a></p>
  <p>One vote per person, and it cannot be changed afterwards. If you did not ask for this, ignore this email and nothing is counted.</p>
  <p style="color: #696969; font-size: 12px;">RaiseTalks keeps a one-way hash of your email for the contest, not the address.</p>
</div>`.trim();
}

async function vote(db: Db, req: Request, body: Body): Promise<Response> {
  const bot = botCheck(body, 1500);
  if (bot === 'honeypot') return json({ success: true, status: 'sent' }, 200);
  if (bot) return fail('generic', 'Invalid submission', 400);
  if (Date.now() > VOTING_CLOSE) return fail('voting_closed', 'Voting is closed', 403);

  const RESEND_API_KEY = Deno.env.get('RESEND_API_KEY');
  const PEPPER = Deno.env.get('MASCOT_HASH_PEPPER');
  if (!RESEND_API_KEY || !PEPPER) throw new Error('Voting is not configured (RESEND_API_KEY, MASCOT_HASH_PEPPER)');

  const email = cleanEmail(body.email);
  if (!email) return fail('email', 'Invalid email address', 400);
  if (isDisposable(email)) return fail('disposable_email', 'Disposable addresses cannot vote', 400);
  const slug = field(body.entry, 80);
  if (!slug) return fail('entry_not_found', 'Unknown entry', 404);

  const hash = await voterHash(PEPPER, email);
  const limited = rateLimited('vote', hash, req);
  if (limited) return limited;

  const { data: entry, error: entryError } = await db
    .from('mascot_gallery')
    .select('id, slug, mascot_name')
    .eq('slug', slug)
    .maybeSingle();
  if (entryError) throw entryError;
  if (!entry) return fail('entry_not_found', 'Unknown entry', 404);

  const { data: existing, error: existingError } = await db
    .from('mascot_votes')
    .select('id, confirmed_at')
    .eq('email_hash', hash)
    .maybeSingle();
  if (existingError) throw existingError;
  if (existing?.confirmed_at) return fail('already_voted', 'This email has already voted', 409);

  // A fresh link each time; an unconfirmed earlier choice is replaced by this one.
  const token = randomHex(32);
  const tokenHash = await sha256Hex(token);
  const pending = { entry_id: entry.id, token_hash: tokenHash, updated_at: new Date().toISOString() };
  if (existing) {
    const { error } = await db.from('mascot_votes').update(pending).eq('id', existing.id).is('confirmed_at', null);
    if (error) throw error;
  } else {
    const { error } = await db.from('mascot_votes').insert({ ...pending, email_hash: hash });
    if (error?.code === '23505') {
      // two requests for the same person at once: the row exists now, point it at this link
      const { error: raceError } = await db.from('mascot_votes').update(pending).eq('email_hash', hash).is('confirmed_at', null);
      if (raceError) throw raceError;
    } else if (error) throw error;
  }

  const link = `${PAGE_URL}?confirm=${token}&entry=${encodeURIComponent(entry.slug)}#gallery`;
  const templateId = Deno.env.get('RESEND_TEMPLATE_MASCOT_VOTE');
  await sendResendRequest(RESEND_API_KEY, {
    from: FROM_EMAIL,
    to: [email],
    subject: `Confirm your vote for ${entry.mascot_name}`,
    // The hosted template when its id is set (variables MASCOT_NAME, CONFIRM_URL); the plain version otherwise.
    ...(templateId
      ? { template: { id: templateId, variables: { MASCOT_NAME: entry.mascot_name, CONFIRM_URL: link } } }
      : { html: voteEmailHtml(entry.mascot_name, link) }),
  });

  return json({ success: true, status: 'sent' }, 200);
}

async function confirm(db: Db, req: Request, body: Body): Promise<Response> {
  const token = typeof body.token === 'string' ? body.token : '';
  if (!/^[0-9a-f]{64}$/.test(token)) return fail('invalid_token', 'Invalid confirmation link', 404);
  const tokenHash = await sha256Hex(token);
  const limited = rateLimited('confirm', tokenHash, req);
  if (limited) return limited;

  const { data: row, error } = await db
    .from('mascot_votes')
    .select('id, entry_id, confirmed_at')
    .eq('token_hash', tokenHash)
    .maybeSingle();
  if (error) throw error;
  if (!row) return fail('invalid_token', 'Invalid confirmation link', 404);

  const already = Boolean(row.confirmed_at);
  if (!already) {
    if (Date.now() > VOTING_CLOSE) return fail('voting_closed', 'Voting is closed', 403);
    const { data: approved, error: approvedError } = await db.from('mascot_gallery').select('id').eq('id', row.entry_id).maybeSingle();
    if (approvedError) throw approvedError;
    if (!approved) return fail('entry_not_found', 'This entry is not in the gallery', 409);
    const { error: updateError } = await db
      .from('mascot_votes')
      .update({ confirmed_at: new Date().toISOString(), updated_at: new Date().toISOString() })
      .eq('id', row.id)
      .is('confirmed_at', null);
    if (updateError) throw updateError;
  }

  const { data: entry, error: entryError } = await db
    .from('mascot_gallery')
    .select('slug, mascot_name, votes')
    .eq('id', row.entry_id)
    .maybeSingle();
  if (entryError) throw entryError;
  return json(
    {
      success: true,
      status: already ? 'already_confirmed' : 'confirmed',
      entry: entry ?? { slug: '', mascot_name: '', votes: 0 },
    },
    200,
  );
}

/* ------------------------------------------------------------------ entry point */

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  if (req.method !== 'POST') {
    return json({ error: 'Method not allowed' }, 405);
  }

  try {
    const SUPABASE_URL = Deno.env.get('SUPABASE_URL');
    const SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
    if (!SUPABASE_URL || !SERVICE_ROLE_KEY) {
      throw new Error('Supabase credentials not configured');
    }
    const db: Db = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, { auth: { persistSession: false, autoRefreshToken: false } });

    const body: Body = await req.json();
    switch (body.action) {
      case 'list':
        return await list(db, SUPABASE_URL);
      case 'upload-url':
        return await uploadUrl(db, req, body);
      case 'submit':
        return await submit(db, req, body, SUPABASE_URL);
      case 'vote':
        return await vote(db, req, body);
      case 'confirm':
        return await confirm(db, req, body);
      default:
        return fail('generic', 'Unknown action', 400);
    }
  } catch (error) {
    console.error('Error processing mascot contest request:', error);
    return fail('generic', 'Failed to process request. Please try again later.', 500);
  }
});
