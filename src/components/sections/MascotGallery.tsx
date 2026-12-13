"use client";

import { startTransition, useActionState, useEffect, useId, useMemo, useRef, useState, type FormEvent } from "react";
import Image from "next/image";
import { Check, Link2, X } from "lucide-react";
import { mascotVoteAction } from "@/lib/forms/actions";
import { isEmail, mascot } from "@/lib/forms/mascot";
import type { MascotConfirmed, MascotEntry, MascotErrorCode } from "@/lib/forms/types";
import { useNow, useSearch } from "@/lib/clock";
import { contest, contestPhase, type mascotContest } from "@/content/marketing/mascotContest";
import { site } from "@/content/site";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Honeypot } from "@/components/ui/Honeypot";
import { Input } from "@/components/ui/Form";
import { InlineLinks } from "@/components/ui/InlineLinks";
import { Lightbox, type LightboxPhoto } from "@/components/ui/Lightbox";
import { cn } from "@/lib/utils";

type Copy = (typeof mascotContest)["gallery"];
type Load = { status: "loading" } | { status: "ready"; entries: MascotEntry[] } | { status: "error" };

const plural = (n: number, one: string, many: string) => (n === 1 ? one : many.replace("{n}", n.toLocaleString("en-US")));
/** Finalist order: most confirmed votes first, a tie goes to the entry submitted first. */
const byVotes = (a: MascotEntry, b: MascotEntry) => b.votes - a.votes || a.createdAt.localeCompare(b.createdAt);
const byNewest = (a: MascotEntry, b: MascotEntry) => b.createdAt.localeCompare(a.createdAt);

/**
 * Mascot Contest gallery: approved entries with their confirmed vote counts, read from the mascot-contest
 * function when the page opens (src/lib/forms/mascot.ts). Each card: artwork (opens the lightbox), mascot name,
 * personality line, designer (links to their post), votes, Vote and a copy-link button.
 * - Vote: a dialog asks for an email and sends the confirmation link; the vote counts only after that link.
 * - ?confirm=<token>: the link from that email. The panel asks for one click to count the vote, so a mail
 *   scanner opening the link cannot vote for anyone.
 * - ?entry=<slug>: the entry's own vote link; the card is scrolled to and outlined.
 * Before the first approved entry, and when the function cannot be reached, the same "opens with the first
 * approved entry" notice shows. After voting closes the counts stay and the Vote buttons go.
 */
export function MascotGallery({ c }: { c: Copy }) {
  const [load, setLoad] = useState<Load>({ status: "loading" });
  const [sort, setSort] = useState<"votes" | "newest">("votes");
  const [voteFor, setVoteFor] = useState<MascotEntry | null>(null);
  const [zoom, setZoom] = useState<{ photo: LightboxPhoto; from: HTMLElement } | null>(null);
  const now = useNow();
  const search = useSearch();
  const params = useMemo(() => new URLSearchParams(search), [search]);
  const token = params.get("confirm");
  const linked = params.get("entry");
  const votingOpen = now === null || contestPhase(now) !== "closed";

  useEffect(() => {
    let alive = true;
    mascot.list().then((r) => {
      if (alive) setLoad(r.ok ? { status: "ready", entries: r.data } : { status: "error" });
    });
    return () => { alive = false; };
  }, []);

  const entries = load.status === "ready" ? load.entries : null;
  const ranked = useMemo(() => (entries ? [...entries].sort(byVotes) : []), [entries]);
  const shown = sort === "votes" ? ranked : [...ranked].sort(byNewest);
  const top = new Set(ranked.slice(0, contest.finalists).filter((e) => e.votes > 0).map((e) => e.slug));
  const total = ranked.reduce((sum, e) => sum + e.votes, 0);
  const ready = load.status === "ready";

  // The entry's own vote link: bring its card into view (the confirmation panel takes priority when both are set).
  useEffect(() => {
    if (!ready || !linked || token) return;
    document.getElementById(`entry-${linked}`)?.scrollIntoView({ block: "center" });
  }, [ready, linked, token]);

  function counted(v: MascotConfirmed) {
    setLoad((s) => (s.status === "ready" ? { status: "ready", entries: s.entries.map((e) => (e.slug === v.slug ? { ...e, votes: v.votes } : e)) } : s));
  }

  return (
    <div className="flex flex-col gap-8">
      {token && <ConfirmPanel c={c} token={token} entry={ranked.find((e) => e.slug === linked)} votingOpen={votingOpen} onCounted={counted} />}

      {load.status === "loading" && <p className="py-10 text-center text-body text-muted" role="status">{c.loading}</p>}

      {(load.status === "error" || (ready && ranked.length === 0)) && (
        <div className="mx-auto flex max-w-[560px] flex-col items-center gap-4 rounded-lg border border-border-2 bg-card-on-alt p-8 text-center tablet:p-10" role="status">
          <h3 className="text-h3 text-headline">{c.empty.title}</h3>
          <p className="text-body text-copy">{c.empty.text}</p>
          {(now === null || contestPhase(now) === "entries") && <Button href="#enter">{c.empty.cta}</Button>}
        </div>
      )}

      {ready && ranked.length > 0 && (
        <>
          <div className="flex flex-col gap-4 max-tablet:px-inner tablet:flex-row tablet:items-center tablet:justify-between">
            <p className="text-body text-muted" aria-live="polite">
              {c.totals.replace("{entries}", plural(ranked.length, c.entryOne, c.entryMany)).replace("{votes}", plural(total, c.voteOne, c.voteMany))}
            </p>
            <div role="group" aria-label={c.sort.label} className="flex gap-2">
              {(["votes", "newest"] as const).map((key) => (
                <Button key={key} variant={sort === key ? "secondary" : "ghost"} size="sm" aria-pressed={sort === key} onClick={() => setSort(key)}>{c.sort[key]}</Button>
              ))}
            </div>
          </div>
          <ul className="grid gap-4 tablet:grid-cols-2 tablet:gap-6 laptop:grid-cols-3 desktop:grid-cols-4">
            {shown.map((e) => {
              const alt = c.card.alt.replace("{mascot}", e.mascotName).replace("{designer}", e.designerName);
              return (
                <li
                  key={e.slug}
                  id={`entry-${e.slug}`}
                  className={cn(
                    "flex scroll-mt-28 flex-col overflow-hidden rounded-lg border bg-card-on-alt transition-[border-color] duration-[var(--duration-card-hover)]",
                    e.slug === linked ? "border-brand-light-blue ring-3 ring-brand-light-blue/20" : "border-border-2",
                  )}
                >
                  <button
                    type="button"
                    aria-label={`${c.card.open}: ${e.mascotName}`}
                    onClick={(ev) => setZoom({ photo: { src: e.imageUrl, alt }, from: ev.currentTarget })}
                    className="relative block aspect-square w-full cursor-zoom-in bg-section-alt focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-light-blue"
                  >
                    <Image src={e.imageUrl} alt={alt} fill sizes="(min-width: 1680px) 340px, (min-width: 1280px) 400px, (min-width: 768px) 50vw, 100vw" className="object-cover" />
                    {top.has(e.slug) && <Badge variant="accent" className="absolute left-3 top-3">{c.card.top}</Badge>}
                  </button>
                  <div className="flex flex-1 flex-col gap-4 p-5">
                    <div className="flex flex-col gap-1">
                      <h3 className="text-h4 text-subheadline">{e.mascotName}</h3>
                      <p className="text-body text-copy">{e.personality}</p>
                      <p className="text-footnote text-muted">
                        {c.card.by}{" "}
                        <a
                          href={e.postUrl}
                          target="_blank"
                          rel="noopener noreferrer nofollow"
                          aria-label={c.card.post.replace("{name}", e.designerName)}
                          className="font-medium text-brand-light-blue underline-offset-2 hover:underline"
                        >
                          {e.designerName}
                        </a>
                      </p>
                    </div>
                    <div className="mt-auto flex items-center justify-between gap-3 border-t border-border-2 pt-4">
                      <p className="text-h4 text-brand-dark-blue">{plural(e.votes, c.voteOne, c.voteMany)}</p>
                      <div className="flex items-center gap-2">
                        <CopyLink url={`${site.url.replace(/\/$/, "")}${contest.path}/?entry=${e.slug}#gallery`} label={`${c.card.copy}: ${e.mascotName}`} copiedLabel={c.card.copied} />
                        {votingOpen
                          ? <Button variant="primary" size="md" onClick={() => setVoteFor(e)} aria-label={c.vote.title.replace("{mascot}", e.mascotName)}>{c.card.vote}</Button>
                          : <span className="text-footnote text-muted">{c.card.closed}</span>}
                      </div>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </>
      )}

      {voteFor && <VoteDialog c={c} entry={voteFor} onClose={() => setVoteFor(null)} />}
      <Lightbox photo={zoom?.photo ?? null} onClose={() => setZoom(null)} closeLabel={c.card.close} returnFocus={zoom?.from} />
    </div>
  );
}

/** Copy-to-clipboard button for an entry's vote link (the CopyField pattern, as an icon button with a 44px target). */
function CopyLink({ url, label, copiedLabel }: { url: string; label: string; copiedLabel: string }) {
  const [copied, setCopied] = useState(false);
  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch { /* clipboard blocked: nothing to do, the address bar still has the page */ }
  }
  return (
    <button
      type="button"
      onClick={copy}
      title={copied ? copiedLabel : label}
      aria-label={copied ? copiedLabel : label}
      className="flex size-11 shrink-0 items-center justify-center rounded-sm border border-border-2 text-[var(--audience-accent)] transition-colors duration-[250ms] hover:bg-section-alt"
    >
      {copied ? <Check className="size-4" aria-hidden /> : <Link2 className="size-4" aria-hidden />}
      <span className="sr-only" aria-live="polite">{copied ? copiedLabel : ""}</span>
    </button>
  );
}

/** Mounted while open (as the Cookie settings dialog): native modal <dialog>, focus stays inside, Esc closes. */
function VoteDialog({ c, entry, onClose }: { c: Copy; entry: MascotEntry; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [result, formAction, isPending] = useActionState(mascotVoteAction, undefined);
  const [clientError, setClientError] = useState<string | null>(null);
  const v = c.vote;
  const error = clientError ?? (result && !result.ok ? (c.errors[result.code] ?? c.errors.generic) : null);

  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) d.showModal();
  }, []);

  // Dispatched by hand, not through the form's `action`, so a refused vote keeps the typed email (React resets a form after its action).
  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    if (!isEmail(String(data.get("email") ?? ""))) return setClientError(c.errors.email);
    setClientError(null);
    startTransition(() => formAction(data));
  }

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onClose={onClose}
      className="m-auto max-h-[calc(100dvh-16px)] w-[calc(100%-16px)] max-w-[480px] overflow-y-auto overscroll-contain rounded-lg border border-border-1 bg-page p-0 text-copy transition-[opacity,translate] duration-[var(--duration-hover)] ease-[var(--ease-soft)] backdrop:bg-ink/60 starting:open:translate-y-2 starting:open:opacity-0"
    >
      <div className="flex items-center justify-between gap-4 border-b border-border-1 py-3 pl-5 pr-4 tablet:pl-8 tablet:pr-6">
        <h2 id={titleId} className="text-h4 text-headline">{v.title.replace("{mascot}", entry.mascotName)}</h2>
        <button
          type="button"
          onClick={() => ref.current?.close()}
          aria-label={v.close}
          className="-m-1 flex size-11 shrink-0 items-center justify-center rounded-sm text-headline transition-colors duration-[250ms] hover:text-brand-light-blue"
        >
          <X className="size-5" />
        </button>
      </div>
      {result?.ok ? (
        <div role="status" className="flex flex-col gap-3 p-5 tablet:p-8">
          <p className="text-h3 text-headline">{v.sent.title}</p>
          <p className="text-body">{v.sent.text.replace("{email}", result.email ?? "").replace("{mascot}", entry.mascotName)}</p>
          <Button variant="ghost" fullWidth onClick={() => ref.current?.close()} className="mt-2">{v.close}</Button>
        </div>
      ) : (
        <form onSubmit={onSubmit} noValidate className="flex flex-col gap-5 p-5 tablet:p-8">
          <Honeypot />
          <input type="hidden" name="entry" value={entry.slug} />
          <p className="text-body">{v.text}</p>
          <Input label={v.email} name="email" type="email" autoComplete="email" maxLength={254} required error={error ?? undefined} onChange={() => clientError && setClientError(null)} />
          <p className="text-footnote text-muted">{v.note}</p>
          <Button type="submit" variant="primary" size="lg" fullWidth disabled={isPending}>{isPending ? "…" : v.submit}</Button>
        </form>
      )}
    </dialog>
  );
}

/** The landing of the link in the confirmation email: one click counts the vote. */
function ConfirmPanel({ c, token, entry, votingOpen, onCounted }: {
  c: Copy; token: string; entry?: MascotEntry; votingOpen: boolean; onCounted: (v: MascotConfirmed) => void;
}) {
  const [state, setState] = useState<{ status: "idle" | "pending" } | { status: "done"; vote: MascotConfirmed } | { status: "failed"; code: MascotErrorCode }>({ status: "idle" });
  const k = c.confirm;

  async function confirm() {
    setState({ status: "pending" });
    const r = await mascot.confirm(token, entry?.slug);
    if (!r.ok) return setState({ status: "failed", code: r.code });
    setState({ status: "done", vote: r.data });
    onCounted(r.data);
  }

  const box = "flex flex-col items-start gap-4 rounded-lg border border-brand-light-blue bg-card-on-alt p-6 tablet:p-8";
  if (state.status === "done") {
    const v = state.vote;
    return (
      <div role="status" className={box}>
        <h3 className="text-h3 text-headline">{k.done.title}</h3>
        <p className="text-body text-copy">
          {v.status === "already_confirmed"
            ? k.done.already
            : k.done.text.replace("{mascot}", v.mascotName).replace("{votes}", plural(v.votes, c.voteOne, c.voteMany))}
        </p>
        <p className="text-body text-copy"><InlineLinks text={k.done.product} /></p>
      </div>
    );
  }
  if (!votingOpen) return <div role="status" className={box}><p className="text-body text-copy">{c.errors.voting_closed}</p></div>;
  return (
    <div className={box}>
      <div className="flex flex-col gap-2">
        <h3 className="text-h3 text-headline">{k.title}</h3>
        <p className="text-body text-copy">{entry ? k.text.replace("{mascot}", entry.mascotName) : k.textPlain}</p>
      </div>
      {state.status === "failed" && <p className="text-footnote text-bad" role="alert">{c.errors[state.code] ?? c.errors.generic}</p>}
      <Button variant="primary" size="lg" onClick={confirm} disabled={state.status === "pending"}>{state.status === "pending" ? "…" : k.button}</Button>
    </div>
  );
}
