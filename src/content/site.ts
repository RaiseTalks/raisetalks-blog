// Site-wide settings, navigation and footer. Changes per website.
// Owner: Studio (Account A)
// Nav follows the LIVE site (raisetalks.com, designer decision): Decoder Game in the
// navbar, Pitch Competitions only in the footer. Footer = Home footer (3257:1403) on every page.

/**
 * external: opens in a new tab (other domains: app, TV, socials, Calendly).
 */
export type NavLink = { label: string; href: string; external?: boolean };

const APP = "https://app.raisetalks.com";
const DEMO = "https://calendly.com/iamdariiava/30min";

/**
 * Holiday look (Dec 2026, approved by DD): blue Father Frost hat on the wordmark, light strings in the announcement
 * bar, light-wrapped 3D logo in the footer. Switches itself off on FESTIVE_UNTIL: the deploy workflow rebuilds every
 * weekday at 05:00 UTC, so the first build on that day restores the normal site. Same build-date rule as the blog
 * (BLOG_BUILD_DATE=YYYY-MM-DD previews a given day).
 */
const FESTIVE_UNTIL = new Date("2027-01-14T00:00:00Z");
const BUILD_DATE = process.env.BLOG_BUILD_DATE ? new Date(process.env.BLOG_BUILD_DATE) : new Date();

export const site = {
  name: "RaiseTalks",
  title: "RaiseTalks — AI Fundraising Workspace",
  description:
    "Global fundraising and due diligence for early-stage ventures. Data rooms, readiness scoring and diligence-ready deal flow for founders and investors.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://raisetalks.com",
  logo: { src: "/icons/logo-header.svg", width: 200, height: 16 }, // final designer file (B-06), viewBox 200x16
  /** No backend on this site. Login / sign-up live on app.raisetalks.com (separate platform). */
  features: { members: false },
  /** Holiday look, on until FESTIVE_UNTIL (see above). */
  festive: BUILD_DATE < FESTIVE_UNTIL,
  links: { app: APP, signIn: `${APP}/sign-in`, signUp: `${APP}/sign-up`, demo: DEMO },
  /**
   * The two MCP servers (story 065.04). Fixed on every deployment: there is no dev MCP host. The root serves
   * founders and investors; /investors is the pitch-deck importer. Read by the home copy field and /llms.txt.
   */
  mcp: { url: "https://mcp.raisetalks.com/", importerUrl: "https://mcp.raisetalks.com/investors" },
} as const;

/**
 * `link` optional: a linked phrase shown before `text` (only that phrase is a link). `href` optional: links the
 * whole strip. Without either the strip is plain text.
 */
export const announcement: { text: string; link?: NavLink; href?: string; dismissLabel: string } = {
  link: { label: "Book a Demo", href: DEMO, external: true },
  text: "to get your Startup Pro Annual Perk from RaiseTalks",
  dismissLabel: "Dismiss announcement",
};

export const nav = {
  public: [
    { label: "About", href: "/about" },
    { label: "Startups", href: "/startups" },
    { label: "Investors", href: "/investors" },
    { label: "Decoder Game", href: "/decoder-game" },
    { label: "Pricing", href: "/pricing" },
    { label: "RaiseTalks TV", href: "https://tv.raisetalks.com", external: true }, // live domain, as on the old site
  ] as NavLink[],
  actions: {
    // Straight to the platform, as on the old site: sign-up there starts the trial and Stripe checkout.
    signIn: { label: "Login", href: `${APP}/sign-in` } as NavLink,
    signUp: { label: "Try it Free", href: `${APP}/sign-up` } as NavLink,
  },
};

export const footer = {
  columns: [
    {
      title: "Company",
      links: [
        { label: "About RaiseTalks", href: "/about" },
        { label: "Startups", href: "/startups" },
        { label: "Investors", href: "/investors" },
        { label: "Careers", href: "https://www.linkedin.com/company/raisetalks/jobs/", external: true },
        { label: "Pitch Competitions", href: "/pitch-competitions" },
        { label: "Mascot Contest", href: "/mascot-contest" },
        { label: "Feature Requests", href: "/feature-request" },
        { label: "Pricing", href: "/pricing" },
        { label: "Media Toolkit", href: `${APP}/brand`, external: true },
      ],
    },
    {
      title: "Platform",
      links: [
        { label: "Startup Catalogue", href: `${APP}/startups`, external: true },
        { label: "Investor Catalogue", href: `${APP}/investors`, external: true },
        { label: "Data Room", href: `${APP}/data-room`, external: true },
        { label: "Inbox", href: `${APP}/inbox`, external: true },
        { label: "Scoring", href: `${APP}/scoring`, external: true },
        { label: "Dealflow", href: `${APP}/investor-pipeline`, external: true },
        { label: "AI Advisor", href: `${APP}/advisor`, external: true },
        { label: "IR Pipeline", href: `${APP}/pipeline`, external: true },
      ],
    },
    {
      title: "Community",
      links: [
        { label: "LinkedIn", href: "https://linkedin.com/company/raisetalks", external: true },
        { label: "YouTube", href: "https://youtube.com/@raisetalks", external: true },
        { label: "Blog", href: "/blog" },
        { label: "Instagram", href: "https://instagram.com/raisetalks", external: true },
        { label: "Facebook", href: "https://facebook.com/raisetalks", external: true },
        { label: "Support", href: "/support" },
      ],
    },
  ] as { title: string; links: NavLink[] }[],
  newsletter: {
    title: "Newsletter",
    text: "Get insights from RaiseTalks and build trust in every round.",
    placeholder: "Enter your Email",
    button: "Subscribe",
    success: "Thanks — you're on the list.",
  },
  affiliate: { label: "Become an affiliate and earn money", href: "/affiliate-program" } as NavLink,
  copyright: "© 2026 RaiseTalks AI, INC. All rights reserved.",
  legal: [
    { label: "Privacy policy", href: "/privacy-policy" },
    { label: "Terms of Service", href: "/terms-of-service" },
    { label: "Refund Policy", href: "/refund-policy" },
    { label: "Trust Center", href: "/trust" },
  ] as NavLink[],
};
