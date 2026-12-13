import type { mascotContest } from "@/content/marketing/mascotContest";
import { Band } from "@/components/layout/Band";
import { Button } from "@/components/ui/Button";
import { Reveal, RevealGroup } from "@/components/motion";
import { cn } from "@/lib/utils";
import { CheckList } from "./Checklist";
import { CopyField } from "./CopyField";
import { Headline } from "./Headline";
import { MascotEntryForm } from "./MascotEntryForm";
import { MascotGallery } from "./MascotGallery";
import { MascotPhase } from "./MascotPhase";

type M = typeof mascotContest;

/**
 * Mascot Contest page sections (/mascot-contest, Dec 2026). Not in Figma: built from the existing section system
 * (Band rhythm, Headline, the Pitch Competitions stats card, the Decoder fact cards, the Feature Request form card).
 * Copy and every contest fact: src/content/marketing/mascotContest.ts.
 */

/** Hero numbers (the Pitch Competitions stats card: one 3-column card from tablet, white tiles 2 + 1 on mobile) and the live status line. */
export function MascotHeroFacts({ stats }: { stats: M["hero"]["stats"] }) {
  return (
    <div className="flex w-full flex-col items-center gap-6">
      <dl className="grid w-full grid-cols-2 gap-3 text-left tablet:flex tablet:w-[520px] tablet:gap-6 tablet:rounded-md tablet:border tablet:border-border-1 tablet:bg-page tablet:p-6">
        {stats.map((s, i) => (
          <div key={s.label} className={cn("flex flex-col gap-px rounded-sm border border-border-1 bg-page p-3 tablet:flex-1 tablet:rounded-none tablet:border-0 tablet:bg-transparent tablet:p-0", i === 2 && "col-span-2")}>
            <dt className="order-2 text-body text-copy">{s.label}</dt>
            <dd className="order-1 text-h3 text-brand-light-blue">{s.value}</dd>
          </div>
        ))}
      </dl>
      <MascotPhase />
    </div>
  );
}

/** Three prize cards (the winner's outlined in brand blue), then the contract and how prizes are paid. */
export function MascotPrizes({ c }: { c: M["prizes"] }) {
  return (
    <Band tone="alt" id="prizes" className="scroll-mt-24" innerClassName="flex flex-col gap-10 laptop:gap-12">
      <Reveal className="flex flex-col items-center gap-4 text-center max-tablet:px-inner">
        <Headline align="center" lead={c.heading.lead} accent={c.heading.accent} />
        <p className="max-w-[640px] text-body text-copy">{c.intro}</p>
      </Reveal>
      <RevealGroup className="grid gap-4 laptop:grid-cols-3 laptop:gap-6">
        {c.items.map((it, i) => (
          <article key={it.place} className={cn("flex h-full flex-col gap-4 rounded-lg border bg-card-on-alt p-6 tablet:p-8", i === 0 ? "border-brand-light-blue" : "border-border-2")}>
            <p className="text-eyebrow text-brand-light-blue">{it.place}</p>
            <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <span className="text-h1 text-headline">{it.amount}</span>
              {"extra" in it && <span className="text-h3-alt text-gradient-audience">{it.extra}</span>}
            </p>
            <p className="text-body text-copy">{it.text}</p>
          </article>
        ))}
      </RevealGroup>
      <RevealGroup className="grid gap-4 tablet:grid-cols-2 tablet:gap-6">
        {[c.contract, c.payment].map((it) => (
          <div key={it.title} className="flex h-full flex-col gap-1 rounded-md border border-border-2 bg-card-on-alt p-5 tablet:p-6">
            <h3 className="text-h4 text-subheadline">{it.title}</h3>
            <p className="text-body text-copy">{it.text}</p>
          </div>
        ))}
      </RevealGroup>
    </Band>
  );
}

/** Entry specs, the three accounts to follow and the hashtag on the left; the entry form card on the right (stacked below laptop). */
export function MascotEnter({ c, hashtag, messages }: { c: M["enter"]; hashtag: string; messages: M["gallery"]["errors"] }) {
  return (
    <Band id="enter" className="scroll-mt-24" innerClassName="grid gap-10 laptop:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] laptop:gap-16">
      <Reveal className="flex flex-col gap-8 max-tablet:px-inner">
        <div className="flex flex-col gap-4">
          <Headline lead={c.heading.lead} accent={c.heading.accent} />
          <p className="text-body text-copy">{c.text}</p>
        </div>
        <div className="flex flex-col gap-3">
          <h3 className="text-h4 text-subheadline">{c.specsTitle}</h3>
          <CheckList items={c.specs} />
        </div>
        <div className="flex flex-col gap-3">
          <h3 className="text-h4 text-subheadline">{c.followTitle}</h3>
          <div className="flex flex-wrap gap-3">
            {c.follow.map((l) => <Button key={l.label} variant="ghost" size="md" href={l.href} external>{l.label}</Button>)}
          </div>
        </div>
        <div className="flex flex-col gap-3">
          <h3 className="text-h4 text-subheadline">{c.hashtagTitle}</h3>
          <CopyField value={hashtag} copiedLabel={c.hashtagCopied} />
        </div>
        <div><Button variant="ghost" size="md" href={c.rulesLink.href}>{c.rulesLink.label}</Button></div>
      </Reveal>
      <Reveal delay={0.1} className="w-full">
        <div className="rounded-lg border border-border-1 bg-card p-6 tablet:p-8 laptop:p-10">
          <MascotEntryForm c={c} messages={messages} />
        </div>
      </Reveal>
    </Band>
  );
}

/** Gallery band: heading, the one-vote line and the live gallery (client leaf). */
export function MascotGallerySection({ c }: { c: M["gallery"] }) {
  return (
    <Band tone="alt" id="gallery" className="scroll-mt-24" innerClassName="flex flex-col gap-10">
      <Reveal className="flex flex-col items-center gap-3 text-center max-tablet:px-inner">
        <Headline align="center" lead={c.heading.lead} accent={c.heading.accent} />
        <p className="text-body text-copy">{c.text}</p>
      </Reveal>
      <MascotGallery c={c} />
    </Band>
  );
}

/** How the winner is chosen: the two stages on the left; the jury's criteria and the key dates on the right. */
export function MascotSelection({ c, criteria }: { c: M["selection"]; criteria: readonly { weight: string; label: string }[] }) {
  const card = "flex flex-col gap-4 rounded-lg border border-border-1 bg-card p-6 tablet:p-8";
  const row = "border-t border-border-1 py-3 first:border-t-0 first:pt-0 last:pb-0";
  return (
    <Band id="selection" className="scroll-mt-24" innerClassName="grid gap-10 laptop:grid-cols-2 laptop:gap-16">
      <Reveal className="flex flex-col gap-8 max-tablet:px-inner">
        <Headline lead={c.heading.lead} accent={c.heading.accent} />
        <ol className="flex flex-col gap-6">
          {c.steps.map((s, i) => (
            <li key={s.title} className="flex gap-4">
              <span className="w-12 shrink-0 text-h2 leading-none text-brand-light-blue" aria-hidden>{String(i + 1).padStart(2, "0")}</span>
              <div className="flex flex-col gap-1">
                <h3 className="text-h4 text-subheadline">{s.title}</h3>
                <p className="text-body text-copy">{s.text}</p>
              </div>
            </li>
          ))}
        </ol>
        <p className="text-body text-muted">{c.notes}</p>
      </Reveal>
      <RevealGroup className="flex flex-col gap-4 tablet:gap-6" itemClassName="h-auto">
        <div className={card}>
          <h3 className="text-h4 text-subheadline">{c.criteriaTitle}</h3>
          <dl className="flex flex-col">
            {criteria.map((k) => (
              <div key={k.label} className={cn("flex items-baseline gap-4", row)}>
                <dt className="order-2 text-body text-copy">{k.label}</dt>
                <dd className="order-1 w-16 shrink-0 text-h3 text-brand-dark-blue">{k.weight}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className={card}>
          <h3 className="text-h4 text-subheadline">{c.datesTitle}</h3>
          <dl className="flex flex-col">
            {c.dates.map((d) => (
              <div key={d.label} className={cn("flex flex-col gap-0.5 tablet:flex-row tablet:justify-between tablet:gap-6", row)}>
                <dt className="text-body font-semibold text-subheadline">{d.label}</dt>
                <dd className="text-body text-copy tablet:text-right">{d.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </RevealGroup>
    </Band>
  );
}
