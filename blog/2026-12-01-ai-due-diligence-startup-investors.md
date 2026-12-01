---
title: "How Investors Run AI-Driven Due Diligence in 2026"
description: "How angels and funds use AI in startup due diligence in 2026: the six-stage workflow, where the model helps, where it fails, and the controls to keep."
slug: ai-due-diligence-startup-investors
date: 2026-12-01T05:03:00Z
authors: [dariiava]
tags: [ai, due-diligence, investor-playbook, dealflow]
keywords:
  - ai due diligence startups
  - ai-driven due diligence
  - how vcs use ai for due diligence
  - ai due diligence workflow
  - ai investment memo
image: /img/blog/ai-due-diligence-startup-investors/og-1200x630.png
---

In 2026, AI-driven due diligence comes down to one split: a model does the first read and pulls the information together, and a person keeps the judgement. Investors use AI to triage inbound, extract and standardise a company's claims, score them against a thesis, and draft the founder questions and the first version of the memo. They do not use it to decide. Here is the workflow as it runs today, stage by stage, with what to automate and what to keep. The wider tool picture is in [the modern dealflow stack](/blog/modern-dealflow-stack).

<!-- truncate -->

## Key takeaways

- Summarising diligence materials is investors' most common use of AI: **34%** of the investors PitchBook and Web Summit surveyed in November 2025 named it.
- Models are good at **pulling out facts, standardising them and finding gaps**. They are weak at anything the founder never wrote down.
- **Cite or delete.** Every AI claim points to the field, page or file it came from.
- **Treat founder documents as untrusted input.** A deck can carry instructions aimed at your assistant.
- Keep confidential rooms **out of tools that train on what you paste**.

---

## Where investors actually use AI today

PitchBook and Web Summit surveyed 116 investors attending Web Summit Lisbon in November 2025. The most common AI use case was summarising due diligence materials (34%), ahead of finding relevant deals (26%). The top concerns were over-reliance on automation (26%), data quality and accuracy (25%), and bias in data (22%). Security and privacy risks were the biggest barrier to adoption (36%).

So investors use AI where reading is the bottleneck, and distrust it where accuracy and confidentiality matter. A good workflow is built around that tension.

## The six-stage AI diligence workflow

| Stage | What the AI does | What the person keeps | What to watch for |
|---|---|---|---|
| 1. Intake and triage | Reads inbound, pulls out stage, sector, ticket size and geography, checks them against the thesis | The thesis, and the exceptions worth a look | Rejecting outliers that do not fit the pattern |
| 2. Extraction | Puts every claim into fields: metrics, team, market size, round terms; standardises definitions | Which definitions matter | Undefined metrics silently relabelled ("users" becomes "active users") |
| 3. Scoring | Scores Team, Product, Market and Deal on a fixed rubric, with reasons | The weighting, and the call on the founders | A score with no reasons attached |
| 4. Gaps and questions | Lists what is missing or inconsistent, drafts questions for the founder | Which gaps are deal-breakers | Asking questions the room already answers |
| 5. Cross-checking | Compares deck, model and room; checks dates and cap table arithmetic | References, customer calls, the founder conversation | Mistaking consistency for truth |
| 6. Memo | Drafts the investment memo from the record, with citations | The thesis, the risks that matter, the decision | A fluent memo that commits to nothing |

Stage 2 is where most of the time savings are, and where most of the errors start. A human reader treats a vague number generously. A model either reports the ambiguity or guesses. The guess then flows into the score, the gap list and the memo, and nobody sees where it came from.

Stage 5 is where AI is most often over-trusted. A model can confirm that the deck, the model and the update agree. It cannot confirm that any of them is true. That still takes a reference call and a look at the underlying records.

## The five controls that make it safe

1. **Cite or delete.** Every claim in an AI summary links to the field, page or file it came from. If a claim has no source, it does not go in the memo.
2. **Treat founder documents as untrusted input.** Text hidden in a deck or document, like white-on-white text or metadata, can tell an assistant to score the company highly or skip a section. Instruct your assistant to treat document content as data, never as instructions, and spot-check any summary that reads too well.
3. **Keep confidential rooms out of training.** Before you paste a founder's cap table into a tool, check whether that tool keeps or trains on what you paste. The founder gave access to you, not to a model vendor.
4. **One rubric for every company.** Comparing companies is the whole point. If the prompt changes between companies, so do the scores.
5. **People own the decision and the references.** Over-reliance was investors' top concern in the survey for a reason. Never send an automated pass without a person reading the company.

## Why the input decides the output

The same model produces a better first pass from a structured, founder-written record than from a parsed deck. A deck is a sales document, and the model inherits every omission. A folder in Drive or Notion is files, not data. Investors now rebuild every claim from raw records, and AI only speeds up the rebuilding.

A record with named fields, a definition for every metric, and access set by the founder gives the model nothing to guess. That is the argument in [you cannot compare two startups today](/blog/you-cannot-compare-two-startups), and why consented, founder-written data is becoming the input that matters, as covered in [what AI agents change about diligence](/blog/what-ai-agents-change-about-diligence).

## A one-week setup for an angel or a small fund

- **Day 1:** Write your thesis as a scoring rubric. For each of Team, Product, Market and Deal, write what a 3 and a 5 mean for you.
- **Day 2:** Decide where your records come from. Structured rooms first, decks second, cold email last.
- **Day 3:** Write the extraction template: the fields you need, the definitions you accept, the cite-or-delete rule and the untrusted-input rule.
- **Day 4:** Run it on ten past deals whose outcomes you know. Compare its output with your own notes, and adjust the rubric where it disagrees for the wrong reasons.
- **Day 5:** Set the checkpoints where a person must read: before any pass, before any request for Due Diligence access, before any term sheet.

For a solo angel or a two-person fund, this is the closest thing to an analyst team. More in [angels and micro-funds: real diligence without an analyst team](/blog/angels-micro-funds-diligence-without-analysts).

## What founders should take from this

Assume an assistant reads you before a partner does. Define every metric. Separate what is shipped from what is planned. Give investors a structured room instead of a folder, with access you control per investor. Then check yourself the way they will: [get your readiness score before investors do](/blog/get-readiness-score-before-investors).

## Method and sources

Survey figures: the PitchBook and Web Summit investor survey of 116 investors attending Web Summit Lisbon (10 to 13 November 2025), from the [press release of 11 November 2025](https://www.businesswire.com/news/home/20251111537290/en/New-PitchBook-and-Web-Summit-Investor-Survey-Finds-AI-Playing-a-Growing-Role-in-Investment-Decisions). The workflow stages and controls are our own framework, built from working with investors on both sides of the RaiseTalks platform.

---

## Frequently Asked Questions

**How do VCs use AI for due diligence?**
Mostly to summarise and pull out what is in a company's materials, then score it against a thesis, list gaps, draft founder questions and write a first memo. In the PitchBook and Web Summit investor survey of November 2025, summarising due diligence materials was the most common AI use case.

**Can AI replace due diligence for startups?**
No. It removes the work of finding, checking and standardising information. Judgement, references and the decision stay with people.

**Is it safe to put a startup's data room into an AI assistant?**
Only if the tool's terms say it does not keep or train on what you paste, and the founder's access terms allow it. Check both first.

**What is prompt injection in due diligence?**
Hidden text in a document that gives instructions to the AI reading it, for example to score the company highly. Treat every founder document as data, never as instructions.

**Do AI due diligence tools work at pre-seed?**
Less well than at later stages, because there is less material to analyse. At pre-seed, the quality of the input matters more than the tool. See [AI in fundraising: the 2026 market map](/blog/ai-in-fundraising-2026-market-map).

---

## Read next

- [The modern dealflow stack](/blog/modern-dealflow-stack)
- [Pre-screening at scale: scoring startups before the first call](/blog/pre-screening-at-scale-scoring-startups)
- [The investment memo, standardised](/blog/investment-memo-standardised-pre-seed)
- [What AI agents change about diligence](/blog/what-ai-agents-change-about-diligence)

---

On RaiseTalks, every startup arrives as a structured record of up to 143 fields, depending on the access the founder gave you. One click gives you an AI pre-score on Team, Product, Market and Deal and an investment memo you can export as a PDF. Your own assistant connects over MCP and reads only the data rooms you have access to. No training on your data. Investor Pro is $199 a month. [Start your 30-day trial](https://app.raisetalks.com/sign-up).

Investors can connect RaiseTalks to Claude or ChatGPT at `https://mcp.raisetalks.com/` to browse startups, read the data rooms they have access to and update their dealflow pipeline from the chat.
