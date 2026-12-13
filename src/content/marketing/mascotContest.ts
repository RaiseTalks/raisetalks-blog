// RaiseTalks Mascot Contest: every fact, date and line of copy for /mascot-contest (the rules page text is in
// src/content/legal/mascotRules.ts and reads its facts from here).
// Facts decided with the founder on 2026-12-13. Change a fact here once and every section, the FAQ, the JSON-LD
// and the rules follow. The two closing instants are also enforced by the edge function
// (supabase/functions/mascot-contest/index.ts, ENTRIES_CLOSE / VOTING_CLOSE): change both together.
import type { Cta, CtaBandContent, Heading, IconName } from "./shared";
import { art } from "./shared";

/* ------------------------------------------------------------------ facts */

/**
 * The X handle is UNCONFIRMED: the company records say @raisetalks_ai, this site's Twitter card
 * (src/app/layout.tsx) says @raisetalks. Confirm before launch. This is the only place it is written, and it is
 * never printed as text: the page says "X" and links here.
 */
const X_HANDLE = "raisetalks_ai";

export const contest = {
  name: "RaiseTalks Mascot Contest",
  line: "Design the face of RaiseTalks.",
  hashtag: "#RaiseTalksMascot",
  path: "/mascot-contest",
  rulesPath: "/mascot-contest/rules",
  shortLink: "raisetalks.com/mascot",
  organiser: { name: "RAISETALKS AI, Inc.", form: "a Delaware corporation", address: ["1111B S Governors Ave STE 34329", "Dover, DE 19904"], email: "support@raisetalks.ai" },
  /** UTC instants. All contest times are Dubai time (GMT+4, no clock change). */
  dates: {
    opens: "2026-12-13T20:00:00Z", //         Monday 14 December 2026, 00:00 Dubai
    entriesClose: "2027-01-14T19:59:59Z", //  Thursday 14 January 2027, 23:59 Dubai (the last moment an entry is accepted)
    votingClose: "2027-01-26T19:59:59Z", //   Tuesday 26 January 2027, 23:59 Dubai (the last moment a vote is confirmed)
    finalists: "2027-01-27T08:00:00Z", //     Wednesday 27 January 2027
    winner: "2027-01-28T08:00:00Z", //        Thursday 28 January 2027
  },
  prizes: { currency: "USD", pool: "$1,000", first: "$500", second: "$300", third: "$200", payDays: 30 },
  finalists: 5,
  /** The same number as a word, for running text. */
  finalistsWord: "five",
  entriesPerDesigner: 2,
  reviewDays: "two working days",
  licenceMonths: 12,
  social: {
    linkedin: { label: "LinkedIn", href: "https://linkedin.com/company/raisetalks" },
    instagram: { label: "Instagram", href: "https://instagram.com/raisetalks" },
    x: { label: "X", href: `https://x.com/${X_HANDLE}` },
  },
  /** What the form and the edge function accept. */
  entry: { minPx: 2000, maxBytes: 5 * 1024 * 1024, maxMb: 5, types: ["image/png", "image/jpeg"], nameMax: 30, personalityMax: 140, postHosts: ["linkedin.com", "instagram.com", "x.com", "twitter.com"] },
  criteria: [
    { weight: "30%", label: "Brand fit" },
    { weight: "30%", label: "Works inside the app at small sizes" },
    { weight: "25%", label: "Character and originality" },
    { weight: "15%", label: "Extends to poses, expressions and motion" },
  ],
} as const;

/* ------------------------------------------------------------------ dates as text (always Dubai time) */

function dubai(iso: string) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Dubai", weekday: "long", day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
  }).formatToParts(new Date(iso));
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  return { weekday: get("weekday"), day: get("day"), month: get("month"), year: get("year"), time: `${get("hour")}:${get("minute")}` };
}
/** "Wednesday 6 January 2027" */
export const longDate = (iso: string) => { const d = dubai(iso); return `${d.weekday} ${d.day} ${d.month} ${d.year}`; };
/** "6 January 2027" */
export const mediumDate = (iso: string) => { const d = dubai(iso); return `${d.day} ${d.month} ${d.year}`; };
/** "6 Jan" */
export const shortDate = (iso: string) => { const d = dubai(iso); return `${d.day} ${d.month.slice(0, 3)}`; };
/** "Wednesday 6 January 2027 at 23:59 Dubai time (GMT+4)" */
export const deadline = (iso: string) => `${longDate(iso)} at ${dubai(iso).time} Dubai time (GMT+4)`;

const D = contest.dates;
const P = contest.prizes;

export type ContestPhase = "entries" | "voting" | "closed";
/** Which part of the contest a moment falls in. `now` in ms. */
export function contestPhase(now: number): ContestPhase {
  if (now <= Date.parse(D.entriesClose)) return "entries";
  if (now <= Date.parse(D.votingClose)) return "voting";
  return "closed";
}

/* ------------------------------------------------------------------ page copy */

const enterCta: Cta = { label: "Enter the contest", href: "#enter" };
const voteCta: Cta = { label: "Vote in the gallery", href: "#gallery" };

export const mascotContest = {
  hero: {
    eyebrow: "Mascot Contest",
    heading: { lead: "Design the face", accent: "of RaiseTalks" } satisfies Heading,
    text: `A ${P.pool} prize pool, a paid contract with RaiseTalks, and your character as the official mascot of the RaiseTalks app. Entries close on ${mediumDate(D.entriesClose)}. The winner is announced on ${mediumDate(D.winner)}.`,
    primary: enterCta,
    secondary: voteCta,
    image: art.heroAlt,
    stats: [
      { value: P.pool, label: "Prize pool" },
      { value: shortDate(D.entriesClose), label: "Entries close" },
      { value: shortDate(D.winner), label: "Winner announced" },
    ],
  },

  /** Live status line under the hero numbers. "{n}" = whole days left. */
  phase: {
    entries: { label: "Entries are open", days: "{n} days left to enter", day: "1 day left to enter", lastDay: "Less than a day left to enter" },
    voting: { label: "Entries are closed, voting is open", days: "{n} days left to vote", day: "1 day left to vote", lastDay: "Less than a day left to vote" },
    closed: { label: "Voting is closed", text: `The winner is announced on ${longDate(D.winner)}` },
    /** Shown in the server HTML and until the browser knows the time. */
    fallback: `Entries close on ${longDate(D.entriesClose)}`,
  },

  brief: {
    statement: "RaiseTalks is the fundraising workspace where founders turn a pitch deck into a structured, scored data room and run their raise, and where investors run diligence. The mascot lives inside the app.",
    where: {
      heading: { lead: "The brief:", accent: "where the mascot lives" } satisfies Heading,
      cta: { label: "See what RaiseTalks does", href: "/startups" } satisfies Cta,
      items: [
        { icon: "sparkles" as IconName, title: "Onboarding and empty states", text: "The first face a founder or an investor meets, and the one that holds a screen before the data arrives." },
        { icon: "message-circle" as IconName, title: "Next to the AI Advisor", text: "It sits beside the advisor that reads the data room and answers the founder's questions." },
        { icon: "trending-up" as IconName, title: "The moment a readiness score moves up", text: "Founders are scored from 1 to 5 on Team, Product, Market and Deal. The mascot marks the moment the score improves." },
        { icon: "layout-grid" as IconName, title: "Loading, success and error states, and the app icon", text: "Small, frequent moments. It has to work in every one of them." },
      ],
    },
    must: {
      heading: { lead: "What the mascot", accent: "must do" } satisfies Heading,
      items: [
        { title: "Read at 32 px", text: "It works at 32 px and at full size, from the app icon to a full-screen empty state." },
        { title: "Work with the brand colours", text: "Navy #003687, blue #0077FF and amber #FFAB0E, on light and on dark." },
        { title: "Feel like a sharp friend", text: "On the founder's side of the table: confident, warm, precise, a little witty." },
        { title: "Travel", text: "Founders and investors in 24 countries will meet it, so no culture-specific symbols or gestures." },
        { title: "Skip the cliches", text: "No rockets, unicorns, piggy banks, light bulbs or dollar signs." },
        { title: "Be your own work", text: "Original and drawn by you. Artwork made by an AI image generator is not accepted." },
      ],
    },
  },

  prizes: {
    heading: { lead: "The prizes", accent: "and the contract" } satisfies Heading,
    intro: `A ${P.pool} prize pool, paid in ${P.currency}. The winner also gets a paid contract with RaiseTalks, and the winning mascot becomes the official mascot of the RaiseTalks app.`,
    items: [
      { place: "1st place", amount: P.first, extra: "and a paid contract", text: "Your character becomes the official mascot of the RaiseTalks app, and you build it out under a paid contract with RaiseTalks." },
      { place: "2nd place", amount: P.second, text: `Picked by the RaiseTalks jury among the ${contest.finalistsWord} finalists. You keep all rights to your entry.` },
      { place: "3rd place", amount: P.third, text: `Picked by the RaiseTalks jury among the ${contest.finalistsWord} finalists. You keep all rights to your entry.` },
    ],
    contract: {
      title: "The contract",
      text: "The winner signs a paid contract with RaiseTalks to build the full mascot kit for the app: poses, expressions, app states and motion-ready source files. The fee is agreed with the winner.",
    },
    payment: {
      title: "How prizes are paid",
      text: `Cash prizes are paid by bank transfer within ${P.payDays} days of the announcement, after the prize winner confirms identity and signs the prize acceptance. Taxes are the prize winner's responsibility.`,
    },
  },

  steps: {
    heading: "How to enter",
    sub: `Five steps. Entries close on ${deadline(D.entriesClose)}.`,
    sliderLabel: "How to enter, steps",
    items: [
      { title: "Follow", text: "Follow RaiseTalks on LinkedIn, Instagram and X." },
      { title: "Design", text: "Design an original mascot for RaiseTalks, to the brief above." },
      { title: "Post", text: `Post it publicly from your own account on at least one of the three, tag RaiseTalks and add ${contest.hashtag}.` },
      { title: "Submit", text: "Submit the entry on this page: the artwork, the mascot's name, one line on its personality and the link to your post." },
      { title: "Share", text: `RaiseTalks checks the entry within ${contest.reviewDays}. Approved entries appear in the gallery with their own vote link. Share it.` },
    ],
  },

  enter: {
    heading: { lead: "Submit", accent: "your entry" } satisfies Heading,
    text: `RaiseTalks checks every entry within ${contest.reviewDays}. Approved entries appear in the gallery with their own vote link.`,
    specsTitle: "Entry specs",
    specs: [
      `One square image, at least ${contest.entry.minPx} x ${contest.entry.minPx} px, PNG or JPG, up to ${contest.entry.maxMb} MB.`,
      `Mascot name up to ${contest.entry.nameMax} characters, personality line up to ${contest.entry.personalityMax}.`,
      `Up to ${contest.entriesPerDesigner} entries per designer.`,
      "Entrants are 18 or older. A team enters through one contact person.",
      "The work is original and your own, not published commercially before, with no third-party characters, logos or real people.",
      "Artwork made by an AI image generator is not accepted. Finalists must be able to hand over layered or vector source files.",
    ],
    followTitle: "Follow RaiseTalks",
    follow: [contest.social.linkedin, contest.social.instagram, contest.social.x],
    hashtagTitle: "Hashtag for your post",
    hashtagCopied: "Copied",
    rulesLink: { label: "Read the official rules", href: contest.rulesPath } satisfies Cta,
    closed: {
      title: "Entries are closed",
      text: `Entries closed on ${deadline(D.entriesClose)}. The gallery stays open for voting until ${longDate(D.votingClose)}.`,
    },
    form: {
      designerName: "Your name *",
      designerNameHint: "Shown in the gallery. A team enters under one contact person.",
      email: "Email *",
      emailHint: "Not shown publicly. RaiseTalks uses it to contact you about your entry.",
      country: "Country *",
      mascotName: "Mascot name *",
      personality: "Personality in one line *",
      /** "{n}" = characters typed, "{max}" = the limit */
      counter: "{n} / {max} characters",
      postUrl: "Link to your public post *",
      postUrlHint: `A LinkedIn, Instagram or X post that shows the mascot, tags RaiseTalks and carries ${contest.hashtag}.`,
      portfolioUrl: "Portfolio link (optional)",
      image: "Artwork *",
      imageHint: `Square PNG or JPG, at least ${contest.entry.minPx} x ${contest.entry.minPx} px, up to ${contest.entry.maxMb} MB.`,
      /** "{w}" x "{h}" = the size of the chosen file */
      imageOk: "{w} x {h} px. Ready to upload.",
      imageChecking: "Checking the image...",
      confirmFollow: "I follow RaiseTalks on LinkedIn, Instagram and X.",
      confirmOriginal: "The work is original and my own, and it was not made by an AI image generator.",
      /** `link` opens the rules in a new tab, so a half-filled form is not lost */
      confirmRules: { before: "I am 18 or older and I accept the", link: "official rules", after: "." },
      submit: "Submit entry",
      sending: "Uploading...",
      errors: {
        designerName: "Please enter your name.",
        email: "Please enter a valid email.",
        country: "Please enter your country.",
        mascotName: "Please name your mascot.",
        personality: "Please describe the personality in one line.",
        postUrl: "Please link a public LinkedIn, Instagram or X post.",
        portfolioUrl: "Please enter a full link, starting with https://.",
        imageMissing: "Please choose your artwork.",
        imageType: "The artwork must be a PNG or JPG file.",
        imageSize: `The file is larger than ${contest.entry.maxMb} MB.`,
        imageRead: "This file could not be read as an image.",
        imageSquare: "The artwork must be square.",
        imageSmall: `The artwork must be at least ${contest.entry.minPx} x ${contest.entry.minPx} px.`,
        confirms: "Please confirm all three statements.",
      },
      success: {
        title: "Entry received",
        text: `RaiseTalks checks the entry within ${contest.reviewDays}. Once approved, it appears in the gallery with its own vote link. Share it.`,
      },
    },
  },

  gallery: {
    heading: { lead: "The gallery:", accent: "vote for your favourite" } satisfies Heading,
    text: "One vote per person, confirmed by email. Vote counts are public.",
    loading: "Loading the gallery...",
    empty: {
      title: "Your mascot will be shown here",
      text: `Every approved entry appears in this gallery with the designer's name and its own vote link, so you can share it and collect votes. RaiseTalks checks each entry within ${contest.reviewDays}. Enter early: an early entry spends more days in front of voters.`,
      cta: "Enter your mascot",
    },
    /** "{entries}" and "{votes}" are counts */
    totals: "{entries} in the gallery · {votes} confirmed",
    entryOne: "1 entry", entryMany: "{n} entries",
    voteOne: "1 vote", voteMany: "{n} votes",
    sort: { label: "Sort the gallery", votes: "Most votes", newest: "Newest" },
    card: {
      by: "by",
      /** "{name}" = designer, opens their post */
      post: "See {name}'s post",
      top: `Top ${contest.finalists}`,
      vote: "Vote",
      closed: "Voting is closed",
      open: "View the artwork",
      copy: "Copy vote link",
      copied: "Link copied",
      close: "Close",
      /** "{mascot}" and "{designer}" */
      alt: "{mascot}, a mascot entry by {designer}",
    },
    vote: {
      /** "{mascot}" = the entry */
      title: "Vote for {mascot}",
      text: "Enter your email and we send you a confirmation link. Your vote counts once you click it, and it cannot be changed afterwards.",
      email: "Email",
      note: "One vote per person. RaiseTalks keeps a one-way hash of your email, not the address.",
      submit: "Send confirmation link",
      close: "Close",
      sent: {
        title: "Check your inbox",
        /** "{email}" and "{mascot}" */
        text: "We sent a confirmation link to {email}. Your vote for {mascot} counts once you click it.",
      },
    },
    confirm: {
      title: "Confirm your vote",
      /** "{mascot}" = the entry in the link */
      text: "You are voting for {mascot}. One vote per person, and it cannot be changed afterwards.",
      textPlain: "One vote per person, and it cannot be changed afterwards.",
      button: "Confirm my vote",
      done: {
        title: "Your vote is counted",
        /** "{mascot}" and "{votes}" ("12 votes") */
        text: `{mascot} now has {votes}. Share the entry so it reaches the final ${contest.finalistsWord}.`,
        already: "This vote was already confirmed. Thank you for voting.",
        /** [label](href) is a link */
        product: "While you are here: RaiseTalks turns a pitch deck into a structured, scored data room in under a minute. [See how it works](/startups)",
      },
    },
    /** Messages for the answers the contest function can give (its `code`). */
    errors: {
      email: "Please enter a valid email.",
      already_voted: "This email has already voted. Each person has one vote.",
      disposable_email: "Please use your regular email address. Disposable addresses cannot vote.",
      entry_not_found: "This entry is not in the gallery.",
      voting_closed: `Voting closed on ${deadline(D.votingClose)}.`,
      entries_closed: `Entries closed on ${deadline(D.entriesClose)}.`,
      too_many_entries: `You have already submitted ${contest.entriesPerDesigner} entries, the limit per designer.`,
      invalid_token: "This confirmation link is not valid. Vote again from the gallery to get a new one.",
      upload_failed: "The artwork could not be uploaded. Please try again.",
      rate_limited: "Too many attempts. Please try again in an hour.",
      generic: "Something went wrong. Please try again.",
    },
  },

  selection: {
    heading: { lead: "How the winner", accent: "is chosen" } satisfies Heading,
    steps: [
      { title: "Public vote", text: `Anyone can vote on this page, once, confirmed by email. The ${contest.finalistsWord} entries with the most confirmed votes when voting closes are the finalists.` },
      { title: "RaiseTalks jury", text: `The RaiseTalks jury (founder, product, design) picks 1st, 2nd and 3rd among the ${contest.finalistsWord} finalists.` },
    ],
    criteriaTitle: "What the jury scores",
    notes: "A tie in votes goes to the entry submitted first. A disqualified finalist is replaced by the next entry by votes.",
    datesTitle: "Key dates",
    dates: [
      { label: "Entries close", value: deadline(D.entriesClose) },
      { label: "Voting closes", value: deadline(D.votingClose) },
      { label: "Five finalists announced", value: longDate(D.finalists) },
      { label: "Winner announced", value: longDate(D.winner) },
    ],
  },

  faq: {
    heading: "Frequently Asked Questions",
    items: [
      { q: "Who can enter?", a: "Anyone aged 18 or older. A team enters through one contact person.\n\nThe contest is not open to RaiseTalks team members and their families, or where such contests are prohibited by law." },
      { q: "What do I submit?", a: `One square image, at least ${contest.entry.minPx} x ${contest.entry.minPx} px, PNG or JPG, up to ${contest.entry.maxMb} MB, together with the mascot's name (up to ${contest.entry.nameMax} characters), one line on its personality (up to ${contest.entry.personalityMax} characters) and the link to your public post.\n\nEach designer can submit up to ${contest.entriesPerDesigner} entries.` },
      { q: "Can I use an AI image generator?", a: "No. Artwork made by an AI image generator is not accepted. The work must be original and your own, and finalists must be able to hand over layered or vector source files." },
      { q: "Where do I post my mascot?", a: `From your own account on at least one of LinkedIn, Instagram or X. The post is public, tags RaiseTalks and carries ${contest.hashtag}. You also follow RaiseTalks on all three.` },
      { q: "When does my entry appear in the gallery?", a: `RaiseTalks checks every entry within ${contest.reviewDays}. Approved entries appear in the gallery with their own vote link. Voting on an entry opens as soon as it is in the gallery.` },
      { q: "How does voting work?", a: "Anyone can vote. Each person has one vote, confirmed by email: you enter your email, click the link in the confirmation email, and the vote counts. It cannot be changed afterwards.\n\nVote counts are public on this page. Votes from bots, disposable addresses or paid voting are removed." },
      { q: "What happens to my email when I vote?", a: "RaiseTalks uses it once, to send the confirmation link, and keeps a one-way hash of the email, not the address." },
      { q: "How is the winner chosen?", a: `The ${contest.finalistsWord} entries with the most confirmed votes when voting closes are the finalists. The RaiseTalks jury (founder, product, design) then picks 1st, 2nd and 3rd among them.\n\n${contest.criteria.map((c) => `- ${c.label}: ${c.weight}`).join("\n")}` },
      { q: "What does the winner get?", a: `${P.first}, a paid contract with RaiseTalks to build the full mascot kit for the app, and the winning character becomes the official mascot of the RaiseTalks app.\n\nSecond place gets ${P.second} and third place ${P.third}.` },
      { q: "Who owns my entry?", a: `You do. By entering you give RaiseTalks a non-exclusive, royalty-free, worldwide licence to show the entry, with credit, on raisetalks.com, RaiseTalks social channels and contest ads, until ${contest.licenceMonths} months after the announcement.\n\nOnly the winner assigns the rights in the winning mascot to RaiseTalks, under the paid contract. 2nd and 3rd place keep their rights.` },
      { q: "When are the results announced?", a: `The ${contest.finalistsWord} finalists are announced on ${longDate(D.finalists)} and the winner on ${longDate(D.winner)}.` },
      { q: "Is the contest connected to LinkedIn, Instagram or X?", a: "No. The contest is not sponsored, endorsed or administered by, or associated with, LinkedIn, Instagram (Meta) or X." },
    ],
  },

  cta: {
    heading: { lead: "The RaiseTalks app", accent: "is waiting for its face." },
    text: `Entries close on ${deadline(D.entriesClose)}. Voting closes on ${longDate(D.votingClose)}.`,
    primary: enterCta,
    secondary: { label: "Read the official rules", href: contest.rulesPath },
  } satisfies CtaBandContent,
};
