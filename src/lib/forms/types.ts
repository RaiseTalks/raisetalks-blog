// Contract for the site's forms (newsletter + lead magnets, contact / co-host interest, feature requests).
// Delivered by supabase.ts (Supabase Edge Functions); mock.ts validates only (contact form, tests).

/** `files`: download links returned by a lead-magnet signup (type → URL, e.g. xlsx / csv). */
export type FormResult = { ok: true; files?: Record<string, string> } | { ok: false; error: string };

/** `magnet`: lead-magnet id known to the newsletter function. `website`: honeypot field (empty for people). */
export type SubscribeOptions = { magnet?: string; website?: string };

export type ContactInput = {
  topic: "general" | "demo" | "co-host" | "pitch-competition";
  name: string;
  email: string;
  message?: string;
};

export const FEATURE_TYPES = ["enhancement", "new-feature", "bug-fix", "integration", "other"] as const;
export const FEATURE_PRIORITIES = ["low", "medium", "high", "critical"] as const;
export const FEATURE_DESCRIPTION_MAX = 2000;

/** /feature-request (Drop 21). Name and use case optional; description 1–2000 characters. */
export type FeatureRequestInput = {
  name?: string;
  email: string;
  type: (typeof FEATURE_TYPES)[number];
  priority: (typeof FEATURE_PRIORITIES)[number];
  description: string;
  useCase?: string;
  /** Honeypot field (empty for people). */
  website?: string;
};

export interface FormService {
  subscribe(email: string, opts?: SubscribeOptions): Promise<FormResult>;
  contact(input: ContactInput): Promise<FormResult>;
  featureRequest(input: FeatureRequestInput): Promise<FormResult>;
}

/* ---------- Mascot Contest (/mascot-contest): delivered by mascot.ts through the mascot-contest function ---------- */

/** One approved entry as the gallery shows it. `votes` = confirmed votes. */
export type MascotEntry = {
  id: string;
  slug: string;
  mascotName: string;
  personality: string;
  designerName: string;
  postUrl: string;
  imageUrl: string;
  votes: number;
  createdAt: string;
};

export type MascotEntryInput = {
  designerName: string;
  email: string;
  country: string;
  mascotName: string;
  personality: string;
  postUrl: string;
  portfolioUrl?: string;
  image: File | null;
  follows: boolean;
  original: boolean;
  acceptsRules: boolean;
  /** Honeypot field (empty for people). */
  website?: string;
};

/** Reasons the contest function gives (its `code`); the page maps them to copy in src/content. */
export type MascotErrorCode =
  | "email" | "already_voted" | "disposable_email" | "entry_not_found" | "voting_closed" | "entries_closed"
  | "too_many_entries" | "invalid_token" | "upload_failed" | "rate_limited" | "generic";

export type MascotResult<T = undefined> = { ok: true; data: T } | { ok: false; code: MascotErrorCode; error: string };

/** A confirmed vote: the entry it went to and that entry's new count. */
export type MascotConfirmed = { status: "confirmed" | "already_confirmed"; slug: string; mascotName: string; votes: number };
