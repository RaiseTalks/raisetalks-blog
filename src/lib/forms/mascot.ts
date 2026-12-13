// Mascot Contest (/mascot-contest): gallery, voting and entries, delivered by the `mascot-contest` Supabase Edge
// Function through the shared `call` helper (supabase.ts). The function answers https://raisetalks.com only (CORS),
// so `npm run dev` runs on sample data instead (mascot.dev.ts). Each dev branch tests process.env.NODE_ENV
// directly so the bundler drops it, and the sample file with it, from the production build.

import { contest } from "@/content/marketing/mascotContest";
import { call as callProject, MASCOT_PROJECT, uploadToSignedUrl, type CallResult } from "./supabase";
import type { MascotConfirmed, MascotEntry, MascotEntryInput, MascotErrorCode, MascotResult } from "./types";

const FN = "mascot-contest";
const call = (fn: string, body: Record<string, unknown>) => callProject(fn, body, MASCOT_PROJECT);
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const CODES: MascotErrorCode[] = [
  "email", "already_voted", "disposable_email", "entry_not_found", "voting_closed", "entries_closed",
  "too_many_entries", "invalid_token", "upload_failed", "rate_limited", "generic",
];

const no = (code: MascotErrorCode, error = "Something went wrong. Please try again."): { ok: false; code: MascotErrorCode; error: string } => ({ ok: false, code, error });

function fail(r: Extract<CallResult, { ok: false }>) {
  if (r.status === 429) return no("rate_limited", r.error);
  return no(CODES.includes(r.code as MascotErrorCode) ? (r.code as MascotErrorCode) : "generic", r.error);
}

const str = (v: unknown) => (typeof v === "string" ? v : "");

/* ---------- checks shared by the entry form and the delivery below ---------- */

export const isEmail = (value: string) => EMAIL_RE.test(value.trim());

export function isHttpUrl(value: string): boolean {
  try {
    const u = new URL(value.trim());
    return u.protocol === "https:" || u.protocol === "http:";
  } catch {
    return false;
  }
}

/** A post on LinkedIn, Instagram or X (twitter.com links still resolve). */
export function isPostUrl(value: string): boolean {
  if (!isHttpUrl(value)) return false;
  const host = new URL(value.trim()).hostname.toLowerCase();
  return contest.entry.postHosts.some((h) => host === h || host.endsWith(`.${h}`));
}

export type ImageProblem = "imageType" | "imageSize" | "imageRead" | "imageSquare" | "imageSmall";

function dimensions(file: File): Promise<{ width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new window.Image();
    img.onload = () => { URL.revokeObjectURL(url); resolve({ width: img.naturalWidth, height: img.naturalHeight }); };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("unreadable image")); };
    img.src = url;
  });
}

/** The entry specs, checked in the browser before anything is uploaded: PNG or JPG, up to 5 MB, square, 2000 px or more. */
export async function checkArtwork(file: File): Promise<{ ok: true; width: number; height: number } | { ok: false; problem: ImageProblem }> {
  if (!(contest.entry.types as readonly string[]).includes(file.type)) return { ok: false, problem: "imageType" };
  if (file.size > contest.entry.maxBytes) return { ok: false, problem: "imageSize" };
  try {
    const { width, height } = await dimensions(file);
    if (width !== height) return { ok: false, problem: "imageSquare" };
    if (width < contest.entry.minPx) return { ok: false, problem: "imageSmall" };
    return { ok: true, width, height };
  } catch {
    return { ok: false, problem: "imageRead" };
  }
}

/* ---------- delivery ---------- */

function toEntry(row: Record<string, unknown>): MascotEntry {
  return {
    id: str(row.id),
    slug: str(row.slug),
    mascotName: str(row.mascot_name),
    personality: str(row.personality),
    designerName: str(row.designer_name),
    postUrl: str(row.post_url),
    imageUrl: str(row.image_url),
    votes: typeof row.votes === "number" ? row.votes : 0,
    createdAt: str(row.created_at),
  };
}

export const mascot = {
  /** Approved entries with their confirmed vote counts. */
  async list(): Promise<MascotResult<MascotEntry[]>> {
    if (process.env.NODE_ENV !== "production") return (await import("./mascot.dev")).devMascot.list();
    const r = await call(FN, { action: "list" });
    if (!r.ok) return fail(r);
    const rows = Array.isArray(r.data.entries) ? (r.data.entries as Record<string, unknown>[]) : [];
    return { ok: true, data: rows.map(toEntry).filter((e) => e.slug && e.imageUrl) };
  },

  /** Asks for the confirmation email. The vote counts only after `confirm`. */
  async vote(slug: string, email: string, website = ""): Promise<MascotResult> {
    if (!isEmail(email)) return no("email");
    if (process.env.NODE_ENV !== "production") return (await import("./mascot.dev")).devMascot.vote(email);
    const r = await call(FN, { action: "vote", entry: slug, email: email.trim(), website });
    return r.ok ? { ok: true, data: undefined } : fail(r);
  },

  /** The link in the confirmation email: counts the vote. `slugHint` only feeds the local sample data. */
  async confirm(token: string, slugHint?: string): Promise<MascotResult<MascotConfirmed>> {
    if (process.env.NODE_ENV !== "production") return (await import("./mascot.dev")).devMascot.confirm(slugHint);
    const r = await call(FN, { action: "confirm", token });
    if (!r.ok) return fail(r);
    const entry = (r.data.entry ?? {}) as Record<string, unknown>;
    return {
      ok: true,
      data: {
        status: r.data.status === "already_confirmed" ? "already_confirmed" : "confirmed",
        slug: str(entry.slug),
        mascotName: str(entry.mascot_name),
        votes: typeof entry.votes === "number" ? entry.votes : 0,
      },
    };
  },

  /** Uploads the artwork through a signed URL, then files the entry for review. */
  async submitEntry(input: MascotEntryInput): Promise<MascotResult<{ slug: string }>> {
    const file = input.image;
    if (!isEmail(input.email) || !file) return no("generic");
    const art = await checkArtwork(file);
    if (!art.ok) return no("upload_failed");
    if (process.env.NODE_ENV !== "production") return (await import("./mascot.dev")).devMascot.submitEntry(input);

    const website = input.website ?? "";
    const email = input.email.trim();
    const ticket = await call(FN, { action: "upload-url", email, contentType: file.type, size: file.size, website });
    if (!ticket.ok) return fail(ticket);
    const signedUrl = str(ticket.data.signedUrl);
    const imagePath = str(ticket.data.path);
    // A filled honeypot gets a success with no upload ticket: stop here, as the function would.
    if (!signedUrl || !imagePath) return { ok: true, data: { slug: "" } };
    if (!(await uploadToSignedUrl(signedUrl, file, MASCOT_PROJECT))) return no("upload_failed");

    const r = await call(FN, {
      action: "submit",
      designerName: input.designerName.trim(),
      email,
      country: input.country.trim(),
      mascotName: input.mascotName.trim(),
      personality: input.personality.trim(),
      postUrl: input.postUrl.trim(),
      portfolioUrl: input.portfolioUrl?.trim() ?? "",
      imagePath,
      follows: input.follows,
      original: input.original,
      acceptsRules: input.acceptsRules,
      website,
    });
    return r.ok ? { ok: true, data: { slug: str(r.data.slug) } } : fail(r);
  },
};
