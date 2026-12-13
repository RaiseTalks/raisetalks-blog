import { mockForms } from "./mock";
import type { FeatureRequestInput, FormResult, FormService, SubscribeOptions } from "./types";

/**
 * Real form delivery: the Supabase Edge Functions in /supabase/functions (same as the old site).
 * - newsletter-subscribe: newsletter + gated lead magnets (Resend); a magnet signup returns its download links
 * - feature-request: posts to the team Telegram chat
 * - mascot-contest: entries, the gallery and voting of the Mascot Contest (mascot.ts builds on `call` here). It runs
 *   in its own Supabase project (MASCOT_PROJECT), apart from the app's, so contest data never sits next to app data.
 * The site is static, so these run in the browser. The anon key is public by design (it only allows calling
 * the functions). CORS allows https://raisetalks.com only, so submissions fail from localhost.
 * Bot protection the functions check: `website` honeypot (filled = silently dropped) and `_formLoadedAt`
 * (a submit sooner than 1.5s after load is rejected).
 */
export type SupabaseProject = { url: string; anonKey: string };

/** The app's project: the newsletter and feature-request functions. */
const SITE_PROJECT: SupabaseProject = {
  url: "https://wzmlpdetrelxzunebnox.supabase.co",
  anonKey:
    "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Ind6bWxwZGV0cmVseHp1bmVibm94Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDQ0NjMxNDksImV4cCI6MjA2MDAzOTE0OX0.-9StrWLSgULqZr_tW8vnqVqts8tVtwJKzEDx2gaBzGc",
};

/** The Mascot Contest's own project (free plan): the mascot-contest function, its tables and the artwork bucket. */
export const MASCOT_PROJECT: SupabaseProject = {
  url: "https://uiqckdqxyooylnxatidh.supabase.co",
  anonKey:
    "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVpcWNrZHF4eW9veWxueGF0aWRoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTcxNjY4MzksImV4cCI6MjExMjc0MjgzOX0.jiGnDxpdhWx0bWU34BQ44ZvD3NCJP98PcrQnUC3yXvw",
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
/** When this module loaded = when the page with the form loaded. */
const loadedAt = Date.now();

/**
 * One POST to an edge function. On failure `error` is the server's text only for 429 (rate limit), otherwise the
 * generic line; `code` carries the function's machine-readable reason when it sends one (mascot-contest does).
 */
export type CallResult = { ok: true; data: Record<string, unknown> } | { ok: false; error: string; status?: number; code?: string };

export async function call(fn: string, body: Record<string, unknown>, project: SupabaseProject = SITE_PROJECT): Promise<CallResult> {
  try {
    const res = await fetch(`${project.url}/functions/v1/${fn}`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${project.anonKey}` },
      body: JSON.stringify({ ...body, _formLoadedAt: loadedAt }),
    });
    const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
    if (!res.ok) {
      return {
        ok: false,
        error: typeof data.error === "string" && res.status === 429 ? data.error : "Something went wrong. Please try again.",
        status: res.status,
        code: typeof data.code === "string" ? data.code : undefined,
      };
    }
    return { ok: true, data };
  } catch {
    return { ok: false, error: "Something went wrong. Please try again." };
  }
}

/**
 * Sends a file straight to Supabase Storage through a signed upload URL that an edge function issued
 * (mascot-contest `upload-url`). Same request supabase-js makes: PUT, the file as the body, no overwrite.
 */
export async function uploadToSignedUrl(signedUrl: string, file: File, project: SupabaseProject): Promise<boolean> {
  try {
    const res = await fetch(signedUrl, {
      method: "PUT",
      headers: { "Content-Type": file.type, "x-upsert": "false", apikey: project.anonKey, Authorization: `Bearer ${project.anonKey}` },
      body: file,
    });
    return res.ok;
  } catch {
    return false;
  }
}

export const supabaseForms: FormService = {
  async subscribe(email: string, opts: SubscribeOptions = {}): Promise<FormResult> {
    if (!EMAIL_RE.test(email.trim())) return { ok: false, error: "Please enter a valid email." };
    const r = await call("newsletter-subscribe", { email: email.trim(), magnet: opts.magnet, website: opts.website ?? "" });
    if (!r.ok) return r;
    return { ok: true, files: (r.data.files as Record<string, string> | undefined) ?? undefined };
  },

  // No contact endpoint yet (the form is not wired on any page): validates only.
  contact: mockForms.contact,

  async featureRequest(input: FeatureRequestInput & { website?: string }): Promise<FormResult> {
    if (!EMAIL_RE.test(input.email.trim())) return { ok: false, error: "Please enter a valid email." };
    if (!input.description.trim()) return { ok: false, error: "Please describe your feature request." };
    const r = await call("feature-request", {
      name: input.name ?? "",
      email: input.email.trim(),
      featureType: input.type,
      priority: input.priority,
      description: input.description,
      useCase: input.useCase ?? "",
      website: input.website ?? "",
    });
    return r.ok ? { ok: true } : r;
  },
};
