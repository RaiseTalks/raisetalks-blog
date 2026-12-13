// Per-page SEO metadata. Page copy lives in one file per page (home.ts, about.ts …),
// added by Studio as each page is built. Owner: Studio (A)

export type PageMeta = { path: string; title: string; description: string };

export const pages = {
  home: { path: "/", title: "Global Fundraising & Due Diligence for early-stage ventures", description: "One workspace for founders and investors: data rooms, readiness scoring, diligence-ready deal flow." },
  about: { path: "/about", title: "About us", description: "Translating founder potential into investor-grade intelligence." },
  startups: { path: "/startups", title: "For Startups", description: "The raise is won before the meeting. Get investor-ready with RaiseTalks." },
  investors: { path: "/investors", title: "For Investors", description: "10,000 decks in. Most aren't ready. Screen faster with RaiseTalks." },
  decoderGame: { path: "/decoder-game", title: "Decoder Game", description: "One chip, one bet. The RaiseTalks Decoder Game for founders and investors." },
  pitchCompetitions: { path: "/pitch-competitions", title: "Pitch Competitions", description: "Discover startups worth meeting at RaiseTalks pitch competitions." },
  featureRequest: { path: "/feature-request", title: "Feature Request", description: "Submit your feature requests and help shape the future of RaiseTalks" },
  affiliate: { path: "/affiliate-program", title: "Affiliate Program", description: "Earn 20% one-time or 10% recurring commissions. Perfect for startup mentors, VC scouts, and accelerators." },
  pricing: { path: "/pricing", title: "Pricing", description: "Plans for founders, investors and venture funds. Monthly or annual billing, cancel anytime." },
  support: { path: "/support", title: "Support: Tutorials, Guides and FAQ", description: "RaiseTalks support: a step-by-step video guide, fundraising how-tos, answers on trials, billing and your data, and direct email help from the team." },
  privacy: { path: "/privacy-policy", title: "Privacy Policy", description: "How RaiseTalks collects, uses and protects your data." },
  terms: { path: "/terms-of-service", title: "Terms of Service", description: "The terms that govern your use of RaiseTalks." },
  refund: { path: "/refund-policy", title: "Refund Policy", description: "Transparent refund terms for RaiseTalks subscriptions." },
  trust: { path: "/trust", title: "Trust Center", description: "How RaiseTalks protects founder and investor data: EU data storage, data room access controls, AI transparency and our EU AI Act assessment." },
  mascotContest: { path: "/mascot-contest", title: "Mascot Contest: $1,000 in Prizes and a Contract", description: "Design the official mascot of the RaiseTalks app: a $1,000 prize pool, a paid contract for the winner and a public vote. Entries close on 14 January 2027." },
  mascotContestRules: { path: "/mascot-contest/rules", title: "Mascot Contest: Official Rules, Voting, Prizes", description: "Official rules of the RaiseTalks Mascot Contest: who can enter, what to submit, how voting works, how the jury picks the winner, the prizes and your rights." },
} satisfies Record<string, PageMeta>;

export type PageKey = keyof typeof pages;
