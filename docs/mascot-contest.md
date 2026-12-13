# Mascot Contest: deploy, moderation and the final count

The contest page (`/mascot-contest`, rules at `/mascot-contest/rules`, short link `/mascot`) is a static page like
the rest of the site. Entries, the gallery and voting go through one Supabase Edge Function, `mascot-contest`, in the
contest's **own free Supabase project `raisetalks-mascot-contest` (ref `uiqckdqxyooylnxatidh`, separate organisation)**,
not the app's project. Nothing of the contest touches the app database. Deployed and tested end to end on
13 December 2026 (entry, approval, gallery, vote email, confirmation, double vote refused; test data deleted).
Secrets set there: `MASCOT_HASH_PEPPER`, `RESEND_API_KEY` (send-only key). Telegram entry alerts are not set.

Contest facts (dates, prizes, rules): `src/content/marketing/mascotContest.ts`. Winner announced 28 January 2027.

## What was added

| Piece | Where |
|---|---|
| Tables `mascot_entries`, `mascot_votes`, view `mascot_gallery`, bucket `mascot-contest` | `supabase/migrations/20261213120000_mascot_contest.sql` |
| Edge Function (actions `list`, `upload-url`, `submit`, `vote`, `confirm`) | `supabase/functions/mascot-contest/index.ts`, `helpers.ts`, `helpers_test.ts` |
| Resend and Telegram helpers shared by functions | `supabase/functions/_shared/notify.ts` (the two older functions are untouched) |
| Browser side | `src/lib/forms/mascot.ts` (uses `call` from `supabase.ts`), `src/components/sections/Mascot*.tsx` |

Security model: the function is the only reader and writer and uses the service role. Both tables have row-level
security with **no policies**, and `anon` / `authenticated` are revoked, so the app and the public API cannot read
or write them. Voters are stored as a peppered SHA-256 hash of the normalised email; no voter address is stored.
The bucket is public-read with no storage policies: files get in only through signed upload URLs the function
issues (5 MB, PNG or JPG, enforced by the bucket).

## Deploy (in this order)

1. **Database.** Run `supabase/migrations/20261213120000_mascot_contest.sql` in the contest project's SQL editor
   (done on 13 December 2026). It is idempotent.
2. **Secrets** (`supabase secrets set NAME=value --project-ref uiqckdqxyooylnxatidh`):

   | Secret | Status | Notes |
   |---|---|---|
   | `MASCOT_HASH_PEPPER` | **new, required** | `openssl rand -hex 32`. Never change it once the first vote exists: every voter hash depends on it, and a new value would let everyone vote again. |
   | `RESEND_API_KEY` | set | Sends the vote confirmation email from `noreply@raisetalks.com`. |
   | `RESEND_TEMPLATE_MASCOT_VOTE` | optional | Id of a hosted Resend template with the variables `MASCOT_NAME` and `CONFIRM_URL`. Without it the function sends a plain HTML email. |
   | `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID` | not set (optional) | A new entry is announced in the team chat (best effort). |
   | `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` | provided by the platform | |

3. **Function.** `supabase functions deploy mascot-contest --project-ref uiqckdqxyooylnxatidh`
   (JWT verification on: the site sends the project's legacy anon key).
4. **Smoke test** from a terminal (CORS does not apply to curl):

   ```bash
   curl -s -X POST https://uiqckdqxyooylnxatidh.supabase.co/functions/v1/mascot-contest \
     -H "Authorization: Bearer <anon key from src/lib/forms/supabase.ts>" \
     -H "Content-Type: application/json" -d '{"action":"list"}'
   # expected: {"success":true,"phase":"entries","entries":[]}
   ```

   Then on https://raisetalks.com/mascot-contest/: submit a test entry, approve it (below), vote for it with your
   own email, click the link, press "Confirm my vote", and delete the test rows.
5. **Site.** Merge the branch; the deploy workflow publishes it.

## Moderating entries

Each new entry arrives as `pending` (and as a Telegram message with the artwork link). Check it against the
rules (square, 2000 px or more, original, not AI-generated, the post is public, tags RaiseTalks and carries
#RaiseTalksMascot), then approve or reject. The promise on the page is two working days.

```sql
-- waiting for review, oldest first
select id, created_at, mascot_name, personality, designer_name, designer_email, country, post_url, portfolio_url,
       'https://uiqckdqxyooylnxatidh.supabase.co/storage/v1/object/public/mascot-contest/' || image_path as artwork
from public.mascot_entries where status = 'pending' order by created_at;

-- approve: the entry appears in the gallery and can be voted for at once
update public.mascot_entries set status = 'approved', reviewed_at = now() where id = '<id>';

-- reject (keep a reason for the email to the designer)
update public.mascot_entries set status = 'rejected', reviewed_at = now(), review_note = '<why>' where id = '<id>';

-- take an approved entry out again (its votes stay in the table but stop showing)
update public.mascot_entries set status = 'rejected', reviewed_at = now(), review_note = '<why>' where id = '<id>';
```

The designer is not emailed automatically on approval or rejection: reply from support@raisetalks.ai with the
vote link `https://raisetalks.com/mascot-contest/?entry=<slug>#gallery`. A rejected entry does not count toward
the limit of 2 entries per designer.

## Watching the vote

```sql
-- the gallery as the page shows it
select slug, mascot_name, designer_name, votes, created_at from public.mascot_gallery order by votes desc, created_at;

-- confirmed votes per entry per hour: a burst on one entry is the pattern to look at
select e.slug, date_trunc('hour', v.confirmed_at) as hour, count(*)
from public.mascot_votes v join public.mascot_entries e on e.id = v.entry_id
where v.confirmed_at is not null group by 1, 2 order by 3 desc limit 50;

-- requested but never confirmed
select count(*) from public.mascot_votes where confirmed_at is null;
```

Removing votes the rules exclude (bots, paid voting): `delete from public.mascot_votes where id in (...)`.
Only timing can identify them, because neither the address nor the IP is stored. Keep a note of what was
removed and why.

## Final count (after Tuesday 26 January 2027, 23:59 Dubai = 19:59:59 UTC)

The function refuses confirmations after that moment, so the table is final.

```sql
-- the five finalists: most confirmed votes, a tie goes to the entry submitted first
select row_number() over (order by votes desc, created_at) as rank, slug, mascot_name, designer_name, votes, created_at
from public.mascot_gallery order by votes desc, created_at limit 5;

-- contact details of the finalists
select e.slug, e.designer_name, e.designer_email, e.country, e.post_url, e.portfolio_url
from public.mascot_entries e join public.mascot_gallery g on g.id = e.id order by g.votes desc, g.created_at limit 5;

-- totals for the announcement
select count(*) as entries, sum(votes) as confirmed_votes from public.mascot_gallery;
```

Export the full gallery (CSV from the SQL editor) before anything is removed. A disqualified finalist is replaced
by the next entry by votes.

## Known limits

- **Rate limiting is in memory** (`_shared/rate-limit.ts`, 5 an hour per key and 10 an hour per IP, per action):
  it resets on a cold start and is per function instance. The real guard against double voting is the unique
  `email_hash`, which does not depend on it.
- **The confirmation email can be aimed at a stranger**: someone can type another person's address. That person
  gets one email saying to ignore it; nothing counts without the click on the page. The limit above caps it at 5
  an hour per address. The confirmation needs a button press on the page, so a mail scanner that opens links
  cannot confirm a vote.
- **Disposable addresses**: a short list of throwaway domains is refused (`helpers.ts`). It is not complete.
  Gmail dots and `+tags` are folded into one voter.
- **CORS** allows `https://raisetalks.com` only (shared `_shared/cors.ts`): `www.`, previews and localhost cannot
  call the function. `npm run dev` therefore runs on sample data (`src/lib/forms/mascot.dev.ts`), which is not
  part of a production build.
- **Form timing**: as in the other functions, a submit from a page left open for more than 24 hours is refused
  until the page is reloaded.
- **Pending artwork is reachable by URL** before approval (public bucket, unguessable path). Files of rejected
  entries and of uploads that were never submitted stay in the bucket until deleted in the dashboard.
- **Image dimensions are checked in the browser only** (square, 2000 px or more). The bucket enforces type and
  size. Check the dimensions when approving.
- **One function instance does not cache the gallery**: every page view calls `list`. Fine for this contest;
  add a short cache if the page gets ad traffic in the tens of thousands.
- **Not run against the real project**: the function passes `deno check`, its helper tests and a local run
  against a stand-in for PostgREST and Storage. The real database, the signed upload and the Resend email are
  first exercised in step 4 above.

## Changing a date

Two places, together: `contest.dates` in `src/content/marketing/mascotContest.ts` (the page, the rules, the FAQ)
and `ENTRIES_CLOSE` / `VOTING_CLOSE` in `supabase/functions/mascot-contest/helpers.ts` (what the function
enforces; redeploy it). `helpers_test.ts` pins the two instants.

## After the contest, and rollback

- Voter hashes have no use after the winner is announced: export the counts, then `delete from public.mascot_votes;`.
- The rules give RaiseTalks a licence to show entries until 12 months after the announcement; entry rows and
  artwork can stay that long.
- Full rollback: the commented block at the end of the migration file, then
  `supabase functions delete mascot-contest --project-ref uiqckdqxyooylnxatidh` and
  `supabase secrets unset MASCOT_HASH_PEPPER RESEND_TEMPLATE_MASCOT_VOTE --project-ref uiqckdqxyooylnxatidh`.

## Local preview and tests

```bash
npm run dev            # http://localhost:3000/mascot-contest/  (use localhost, not 127.0.0.1: Next blocks dev resources for other hosts)
# sample-data switches, dev only:
#   ?gallery=sample                              the gallery with sample entries (default: empty, as live)
#   ?entry=sample-entry-4#gallery                an entry's own vote link
#   ?confirm=dev&entry=sample-entry-2#gallery    the link from the confirmation email
#   ?now=2027-01-08T12:00:00Z                    the page on a given day (entries closed, voting open)
#   vote with voted@example.com                  the "already voted" answer

# the function (Deno; the env var stops Deno from reading the site's package.json)
cd supabase/functions
DENO_NO_PACKAGE_JSON=1 deno check --no-lock mascot-contest/index.ts
DENO_NO_PACKAGE_JSON=1 deno test --no-lock mascot-contest/
```
