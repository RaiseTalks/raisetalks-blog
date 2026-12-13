// Official rules of the RaiseTalks Mascot Contest (/mascot-contest/rules). Format: see privacy.ts.
// Every fact (dates, prizes, limits, criteria) is read from src/content/marketing/mascotContest.ts, so the rules
// and the contest page cannot disagree. Sections 12 to 16 (privacy, platforms, disqualification, liability, law)
// are standard contest terms written for this page: have counsel read them before launch.
import type { LegalDoc } from "./types";
import { contest, deadline, longDate } from "../marketing/mascotContest";

const c = contest;
const d = c.dates;
const p = c.prizes;
const o = c.organiser;

export const mascotRules: LegalDoc = {
  updated: "December 13, 2026",
  title: "Official Rules",
  subtitle: `${c.name}. ${c.line}`,
  intro: [
    `These are the official rules of the **${c.name}**, organised by **${o.name}**, ${o.form} (“RaiseTalks”). By entering or voting you accept them.`,
    "The contest is a competition of skill: a public vote decides the finalists and a jury judges them on stated criteria. Entering and voting are free. No purchase or payment is needed to enter, to vote or to win.",
  ],
  body: String.raw`
h2|1. Organiser
p|The contest is organised by **${o.name}**, ${o.form}, ${o.address.join(", ")} (“RaiseTalks”).
p|Questions about the contest go to ${o.email} by email.
h2|2. Contest period
p|All times are Dubai time (GMT+4).
th|What ¦ When
tr|Contest opens ¦ ${longDate(d.opens)}
tr|Entries close ¦ ${deadline(d.entriesClose)}
tr|Voting ¦ Opens for each entry when it is approved into the gallery. Closes on ${deadline(d.votingClose)}
tr|Five finalists announced ¦ ${longDate(d.finalists)}
tr|Winner announced ¦ ${longDate(d.winner)}
h2|3. Who can enter
li|Entrants are 18 or older.
li|A team enters through one contact person, who accepts these rules for the team and receives any prize.
li|The contest is not open to RaiseTalks team members and their families.
li|The contest is not open where such contests are prohibited by law.
h2|4. How to enter
p|Entering is free. To enter:
li|Follow RaiseTalks on [LinkedIn](${c.social.linkedin.href}), [Instagram](${c.social.instagram.href}) and [X](${c.social.x.href}).
li|Design an original mascot for RaiseTalks, to the brief on the [contest page](${c.path}).
li|Post it publicly from your own account on at least one of the three (LinkedIn, Instagram or X), tag RaiseTalks and add **${c.hashtag}**.
li|Submit the entry on the [contest page](${c.path}): the artwork, the mascot's name, one line on its personality and the link to your post.
p|Each designer can submit up to ${c.entriesPerDesigner} entries. Entries sent in any other way are not accepted.
h2|5. Entry requirements
li|One square image, at least ${c.entry.minPx} x ${c.entry.minPx} px, PNG or JPG, up to ${c.entry.maxMb} MB.
li|A mascot name of up to ${c.entry.nameMax} characters and a personality line of up to ${c.entry.personalityMax} characters.
li|The work is original and the entrant's own, and it was not published commercially before.
li|The work contains no third-party characters, logos or real people.
li|**Artwork made by an AI image generator is not accepted.** Finalists must be able to hand over layered or vector source files.
h2|6. Review of entries
p|RaiseTalks checks every entry against these rules within ${c.reviewDays}. Approved entries appear in the gallery on the contest page with their own vote link. An entry that does not meet the rules is not shown.
h2|7. Voting
li|Anyone can vote. Voting is free.
li|**One vote per person, confirmed by email.** A vote counts once the voter clicks the link in the confirmation email, and it cannot be changed afterwards.
li|RaiseTalks keeps a one-way hash of the voter's email, not the address.
li|Vote counts are public on the contest page.
li|Votes from bots, disposable addresses or paid voting are removed.
h2|8. Finalists, jury and criteria
p|The ${c.finalistsWord} entries with the most confirmed votes when voting closes are the finalists. A tie in votes goes to the entry submitted first.
p|The RaiseTalks jury (founder, product, design) picks 1st, 2nd and 3rd among the ${c.finalistsWord} finalists on these criteria:
th|Criterion ¦ Weight
${c.criteria.map((k) => `tr|${k.label} ¦ ${k.weight}`).join("\n")}
p|A disqualified finalist is replaced by the next entry by votes. The jury's decision is final.
h2|9. Prizes and the contract
p|The prize pool is **${p.pool}**, in ${p.currency}.
th|Place ¦ Prize
tr|1st ¦ ${p.first} and a paid contract with RaiseTalks
tr|2nd ¦ ${p.second}
tr|3rd ¦ ${p.third}
p|**The contract.** The winner also gets a paid contract with RaiseTalks to build the full mascot kit for the app: poses, expressions, app states and motion-ready source files. The fee is agreed with the winner.
p|**The official mascot.** The winning mascot becomes the official mascot of the RaiseTalks app.
p|**Payment.** Cash prizes are paid by bank transfer within ${p.payDays} days of the announcement, after the prize winner confirms identity and signs the prize acceptance. Taxes are the prize winner's responsibility. Prizes cannot be exchanged or transferred.
h2|10. Intellectual property
li|Entrants keep ownership of their entries.
li|The winner assigns all rights in the winning mascot to ${o.name} under the paid contract. The first prize is paid once that assignment is signed.
li|2nd and 3rd place keep their rights.
h2|11. Licence to show entries
p|By entering, entrants give RaiseTalks a non-exclusive, royalty-free, worldwide licence to show the entry, with credit, on raisetalks.com, RaiseTalks social channels and contest ads, until ${c.licenceMonths} months after the announcement.
h2|12. Privacy
li|**Entrants.** RaiseTalks collects the entrant's name, email, country, the links they give and the artwork. The gallery shows the name, the mascot's name and personality line, the artwork and the link to the entrant's post. The email and the country are not shown.
li|**Voters.** RaiseTalks uses the voter's email once, to send the confirmation link, and keeps a one-way hash of it, not the address. The confirmation email is delivered by our email provider, which keeps its own delivery record.
p|RaiseTalks uses this data to run the contest and to show entries as described in section 11, and handles it under the [Privacy Policy](/privacy-policy). To have your data corrected or removed, write to ${o.email} by email.
h2|13. LinkedIn, Instagram and X
p|The contest is not sponsored, endorsed or administered by, or associated with, LinkedIn, Instagram (Meta) or X. By taking part, entrants and voters release those platforms from any responsibility for the contest. Posts made for the contest follow each platform's own terms.
h2|14. Disqualification
p|RaiseTalks may remove an entry or a vote, at any stage, when:
li|the entry or the entrant does not meet these rules, or the information given is false
li|the work is not the entrant's own, or it infringes someone else's rights
li|votes were gained through bots, disposable addresses, paid voting or any other manipulation
li|the entry or the post is unlawful, hateful or offensive
h2|15. Changes and liability
p|If fraud, a technical failure or an event outside its control makes it impossible to run the contest fairly, RaiseTalks may extend, pause or cancel it, and will say so on the contest page.
p|To the extent the law allows, RaiseTalks is not liable for entries or votes that are lost, late or incomplete because of technical problems outside its control.
h2|16. Governing law
p|These rules are governed by the laws of the State of Delaware, United States, without regard to conflict-of-law principles. Any disputes shall be resolved through binding arbitration in Delaware or a court of competent jurisdiction.
p|Nothing in these rules limits rights you have under the mandatory law of the country where you live.
h2|17. Contact
br|**${o.name}**
${o.address.map((line) => `br|${line}`).join("\n")}
br|Email: ${o.email}
btn|Back to the contest ¦ ${c.path}
`,
};
