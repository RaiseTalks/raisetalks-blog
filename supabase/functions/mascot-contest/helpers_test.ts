// deno test supabase/functions/mascot-contest/
import { assert, assertEquals } from 'https://deno.land/std@0.168.0/testing/asserts.ts';
import {
  cleanEmail, ENTRIES_CLOSE, field, isDisposable, isImagePath, isPostUrl, normaliseEmail, phaseAt, randomHex, sha256Hex,
  slugify, VOTING_CLOSE, voterHash,
} from './helpers.ts';

Deno.test('closing moments are 23:59:59 Dubai (GMT+4)', () => {
  assertEquals(new Date(ENTRIES_CLOSE).toISOString(), '2027-01-14T19:59:59.000Z');
  assertEquals(new Date(VOTING_CLOSE).toISOString(), '2027-01-26T19:59:59.000Z');
  assertEquals(phaseAt(Date.parse('2026-12-17T10:00:00Z')), 'entries');
  assertEquals(phaseAt(ENTRIES_CLOSE), 'entries');
  assertEquals(phaseAt(ENTRIES_CLOSE + 1000), 'voting');
  assertEquals(phaseAt(VOTING_CLOSE), 'voting');
  assertEquals(phaseAt(VOTING_CLOSE + 1000), 'closed');
});

Deno.test('cleanEmail trims, lower-cases and rejects junk', () => {
  assertEquals(cleanEmail('  Jane.Doe@Example.COM '), 'jane.doe@example.com');
  assertEquals(cleanEmail('no-at-sign'), '');
  assertEquals(cleanEmail('a b@example.com'), '');
  assertEquals(cleanEmail(42), '');
  assertEquals(cleanEmail(`${'a'.repeat(250)}@example.com`), '');
});

Deno.test('normaliseEmail gives one key per person', () => {
  assertEquals(normaliseEmail('jane.doe+vote2@gmail.com'), 'janedoe@gmail.com');
  assertEquals(normaliseEmail('janedoe@googlemail.com'), 'janedoe@gmail.com');
  assertEquals(normaliseEmail('jane.doe+x@studio.design'), 'jane.doe@studio.design');
});

Deno.test('voterHash: same person same hash, pepper changes it, no address inside', async () => {
  const a = await voterHash('pepper', 'jane.doe@gmail.com');
  const b = await voterHash('pepper', 'janedoe+2@googlemail.com');
  const c = await voterHash('other', 'jane.doe@gmail.com');
  assertEquals(a, b);
  assert(a !== c);
  assertEquals(a.length, 64);
  assert(!a.includes('jane'));
});

Deno.test('sha256Hex matches a known vector', async () => {
  assertEquals(await sha256Hex('abc'), 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
});

Deno.test('disposable inboxes are refused', () => {
  assert(isDisposable('x@mailinator.com'));
  assert(!isDisposable('x@gmail.com'));
});

Deno.test('isPostUrl accepts only LinkedIn, Instagram and X posts', () => {
  assert(isPostUrl('https://www.linkedin.com/posts/someone_raisetalksmascot-activity-1'));
  assert(isPostUrl('https://instagram.com/p/abc/'));
  assert(isPostUrl('https://x.com/someone/status/1'));
  assert(isPostUrl('https://twitter.com/someone/status/1'));
  assert(!isPostUrl('https://notlinkedin.com/posts/1'));
  assert(!isPostUrl('https://linkedin.com.evil.example/posts/1'));
  assert(!isPostUrl('javascript:alert(1)'));
  assert(!isPostUrl('linkedin.com/posts/1'));
});

Deno.test('isImagePath accepts only paths the function issues', () => {
  assert(isImagePath('entries/123e4567-e89b-42d3-a456-426614174000.png'));
  assert(isImagePath('entries/123e4567-e89b-42d3-a456-426614174000.jpg'));
  assert(!isImagePath('entries/../secret.png'));
  assert(!isImagePath('other/123e4567-e89b-42d3-a456-426614174000.png'));
  assert(!isImagePath('entries/123e4567-e89b-42d3-a456-426614174000.svg'));
});

Deno.test('slugify', () => {
  assertEquals(slugify('Pixel the Fox', '3fa9'), 'pixel-the-fox-3fa9');
  assertEquals(slugify('  Émile & Zoë!  ', 'aa11'), 'emile-zoe-aa11');
  assertEquals(slugify('???', 'aa11'), 'mascot-aa11');
});

Deno.test('randomHex and field', () => {
  assertEquals(randomHex(32).length, 64);
  assert(randomHex(32) !== randomHex(32));
  assertEquals(field('  hi  ', 10), 'hi');
  assertEquals(field('', 10), null);
  assertEquals(field('', 10, false), '');
  assertEquals(field('x'.repeat(11), 10), null);
  assertEquals(field(undefined, 10), null);
  assertEquals(field(undefined, 10, false), '');
});
