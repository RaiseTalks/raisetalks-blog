import type { Metadata } from "next";
import { Band, GridGap } from "@/components/layout";
import {
  CheckGrid, CtaBand, Faq, Headline, MascotEnter, MascotGallerySection, MascotHeroFacts, MascotPrizes, MascotSelection, PageHero, PerksGrid,
  ProcessSteps, StatementBanner,
} from "@/components/sections";
import { Reveal } from "@/components/motion";
import { contest, mascotContest as m } from "@/content/marketing/mascotContest";
import { pages } from "@/content/marketing/pages";
import { site } from "@/content/site";

export const metadata: Metadata = {
  title: pages.mascotContest.title,
  description: pages.mascotContest.description,
  keywords: ["RaiseTalks mascot contest", "mascot design contest", "mascot design competition", "design contest with prize", "startup mascot design"],
  alternates: { canonical: pages.mascotContest.path },
};

/**
 * Mascot Contest (14 Dec 2026 to 28 Jan 2027). Not in Figma: composed from the existing sections, as Decoder Game
 * and Pitch Competitions. Order: hero with the numbers and the live status, the brief, prizes and the contract,
 * the five steps, the entry form (#enter), the gallery with voting (#gallery), how the winner is chosen, FAQ, CTA.
 * Entries and votes go through the mascot-contest Supabase function (docs/mascot-contest.md); the page reads the
 * gallery in the browser, so the daily static build never shows stale counts.
 */
export default function MascotContestPage() {
  const base = site.url.replace(/\/$/, "");
  const url = `${base}${pages.mascotContest.path}/`;
  const plain = (t: string) => t.replace(/\n- /g, " ").replace(/\s*\n+\s*/g, " ");
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage", "@id": `${url}#webpage`, url, name: contest.name, description: pages.mascotContest.description,
        inLanguage: "en", isPartOf: { "@type": "WebSite", name: site.name, url: base }, about: { "@id": `${base}/#organization` },
      },
      {
        "@type": "FAQPage",
        mainEntity: m.faq.items.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: plain(f.a) } })),
      },
    ],
  };

  return (
    <div data-audience="investors">
      {/* `<` escaped as on Home, so no copy can close the script tag */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
      <PageHero eyebrow={m.hero.eyebrow} heading={m.hero.heading} text={m.hero.text} primary={m.hero.primary} secondary={m.hero.secondary} image={m.hero.image} imageFit="contain" textWidth="max-w-[560px]">
        <MascotHeroFacts stats={m.hero.stats} />
      </PageHero>
      <GridGap width="medium" />
      <StatementBanner text={m.brief.statement} width="medium" />
      <GridGap width="medium" />
      <PerksGrid c={{ ...m.brief.where, tone: "page", alignTop: true }} />
      <GridGap />
      <CheckGrid heading={m.brief.must.heading} items={m.brief.must.items} headingMobileLeft />
      <GridGap />
      <MascotPrizes c={m.prizes} />
      {/* How to enter brings its own blue grid rows (BrandFrame), so no white rows around it */}
      <ProcessSteps heading={m.steps.heading} sub={m.steps.sub} steps={m.steps.items} variant="simple" framed sliderLabel={m.steps.sliderLabel} />
      <MascotEnter c={m.enter} hashtag={contest.hashtag} messages={m.gallery.errors} />
      <GridGap />
      <MascotGallerySection c={m.gallery} />
      <GridGap />
      <MascotSelection c={m.selection} criteria={contest.criteria} />
      <GridGap width="medium" />
      <Band tone="alt" width="medium" innerClassName="flex flex-col gap-10 max-tablet:px-7">
        <Reveal><Headline align="center" lead={m.faq.heading} /></Reveal>
        <Faq items={m.faq.items} idPrefix="mascot-faq" tone="alt" />
      </Band>
      <CtaBand c={m.cta} />
    </div>
  );
}
