// Local preview data for the Mascot Contest (`npm run dev` only, see mascot.ts): clearly fictional entries with
// flat placeholder tiles instead of artwork, and stand-ins for the function's answers so the vote dialog, the
// confirmation panel and the entry form can be tried without a backend. Not part of a production build.
// The tile colours are plain values on purpose: this is sample data inside an <img>, not site styling.

import type { MascotConfirmed, MascotEntry, MascotEntryInput, MascotResult } from "./types";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function tile(n: number, background: string, ink: string): string {
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 800">` +
    `<rect width="800" height="800" fill="${background}"/>` +
    `<text x="400" y="390" text-anchor="middle" font-family="sans-serif" font-size="64" fill="${ink}">Sample entry ${n}</text>` +
    `<text x="400" y="450" text-anchor="middle" font-family="sans-serif" font-size="28" fill="${ink}">placeholder tile, local preview</text>` +
    `</svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

const TILES: [string, string][] = [
  ["#e8eef7", "#003687"], ["#f4f6f8", "#333333"], ["#dfeaff", "#003687"], ["#f7f1e3", "#5c4a1c"],
  ["#eef1f4", "#333333"], ["#e3ecfb", "#003687"], ["#f2f2f2", "#333333"],
];
const VOTES = [42, 31, 18, 12, 7, 3, 0];

const entries: MascotEntry[] = VOTES.map((votes, i) => ({
  id: `sample-${i + 1}`,
  slug: `sample-entry-${i + 1}`,
  mascotName: `Sample ${i + 1}`,
  personality: "Sample personality line for the local preview, not a real entry.",
  designerName: `Sample Designer ${String.fromCharCode(65 + i)}`,
  postUrl: "https://example.com/",
  imageUrl: tile(i + 1, ...TILES[i]),
  votes,
  createdAt: new Date(Date.UTC(2026, 11, 17 + i, 9)).toISOString(),
}));

export const devMascot = {
  async list(): Promise<MascotResult<MascotEntry[]>> {
    await wait(300);
    // Empty by default, as the live gallery is before the first approved entry; ?gallery=sample shows sample entries.
    if (new URLSearchParams(window.location.search).get("gallery") !== "sample") return { ok: true, data: [] };
    return { ok: true, data: entries.map((e) => ({ ...e })) };
  },

  /** voted@example.com answers as an email that has already voted. */
  async vote(email: string): Promise<MascotResult> {
    await wait(600);
    if (email.trim().toLowerCase() === "voted@example.com") return { ok: false, code: "already_voted", error: "already voted" };
    console.info("mascot dev sample, vote", { email: email.trim() });
    return { ok: true, data: undefined };
  },

  async confirm(slug?: string): Promise<MascotResult<MascotConfirmed>> {
    await wait(600);
    const entry = entries.find((e) => e.slug === slug) ?? entries[0];
    entry.votes += 1;
    return { ok: true, data: { status: "confirmed", slug: entry.slug, mascotName: entry.mascotName, votes: entry.votes } };
  },

  async submitEntry(input: MascotEntryInput): Promise<MascotResult<{ slug: string }>> {
    await wait(900);
    console.info("mascot dev sample, entry", { ...input, image: input.image?.name });
    return { ok: true, data: { slug: "sample-entry-new" } };
  },
};
