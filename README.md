# Learning

A personal study site: interactive notes on deals, privacy, software IP, and
Hong Kong and Canadian financial regulation. Static Next.js site (no backend),
published on GitHub Pages by `.github/workflows/deploy-pages.yml` on every push to the default
branch.

## Topics

| Topic | Route | Status |
|---|---|---|
| M&A — U.S. private-company Asset Purchase Agreement | `/mna/` | Live |
| Privacy & data protection — GDPR (DataGuard) | `/privacy/dataguard/index.html` | Live |
| HK banking regulation — Banking Ordinance (Cap. 155), HKMA | `/hk-banking/` | Live |
| HK securities regulation — SFO (Cap. 571), SFC | `/hk-securities/` | Live |
| HK insurance regulation — Insurance Ordinance (Cap. 41), IA | `/hk-insurance/` | Live |
| Canadian banking regulation — Bank Act (S.C. 1991, c. 46), OSFI | `/ca-banking/` | Live |
| Open source & software IP — U.S. and Hong Kong law, with EU, UK and Canada notes | `/software-ip/` | Live |

The home page (`app/page.tsx`) always opens on every course, in the same order.

## Layout

The site reads as **courses**, each with **chapters**, each with **topics**. In
the code a chapter is a `stage` and a topic a `step`. All six courses share one
shell (`components/volume/`); their titles, one-line descriptions and order are
in `lib/courses.ts`.

- **Home** (`components/hub/Home.tsx`): every course, grouped by field and
  always in the same order, then the practice tools. What the reader did last
  comes after: the topic to continue with, topics updated since they were read,
  and topics saved for later.
- **Course page** (`Contents.tsx`): the course's table of contents. The rule
  under a chapter fills as it is read; the chevron shows its topics.
- **Topic** (`StepView.tsx`): one screen per topic, with "Mark as read, next"
  and "Save" at the foot. Each point is a label and its first sentence, with
  the citation under it and the rest behind a tap (`Points.tsx`, split by
  `lib/points.ts`; the wording is not changed, but an opening "s.90" is written
  out as "Section 90"). Wide screens add the chapter list at the side
  (`SideNav.tsx`) and set labels in the margin.
- **Tabs**: Law, any tools, Checklist, Notes and Terms.

**Look.** Navy header (`components/ui/Masthead.tsx`), white page, thin rules
and one accent colour for the whole site. Titles are set in Source Serif 4
(`font-display`) and text in Source Sans 3. Colours are theme variables in
`app/globals.css`, with a dark set. Yellow marks updated text and nothing else.

**Reading record** (`lib/steps.ts`). Marking a topic as read stores its id, the
day, a hash of its text and a short hash per sentence, in this browser only
(`learning:<module>:steps:v1`). When its text later changes, it is tagged
"Updated since you read it" and the new sentences are highlighted. An id must
therefore stay the same when the text is edited. A change of wording that is
not a change of content can be listed in `lib/reworded.ts` so that it is not
flagged. `lib/stepBuild.ts` builds the topics with no browser code, so the home
page carries only titles and hashes.

**Addresses.** `/hk-banking/` is the course page; `/hk-banking/#technology`
opens a chapter where the reader is up to;
`/hk-banking/#technology/essentials/<topic>` is one topic;
`/hk-banking/#technology/checklist` is a tab. Opening a chapter adds one
browser history entry, so Back returns to the course page
(`lib/useVolumeNav.ts`).

Diagrams and concept maps are drawn in CSS from the figures in the notes
(`SectionVisual.tsx`, `ConceptMap.tsx` in `components/ui/`); screen readers get
the same links as sentences. Abbreviations (`data/abbreviations.json`) open
their full name on tap. The site can be added to a phone's home screen
(`app/manifest.ts`), where it opens full screen.

## M&A — interactive APA workflow

An interactive walkthrough of a U.S. private-company **Asset Purchase
Agreement (APA)** transaction, from strategy through post-closing. The deal
is split into 9 chapters. Each chapter gives plain-English and practitioner
bullet points side by side, then tabs for the documents produced at that
stage, the contract clauses that typically appear, and a glossary.

1. **Strategy** *(pre-process, internal to each side)*
2. **NDA** — confidentiality
3. **LOI / Term Sheet** — non-binding intent (deal-type branch point)
4. **Due Diligence**
5. **APA Drafting & Negotiation**
6. **Signing**
7. **Pre-Closing** — covenants, regulatory, conditions
8. **Closing** — bill of sale, assignments, funds flow
9. **Post-Closing** — true-up, indemnification, integration

APA is the only complete deal type; SPA and Merger paths are shown greyed
out. Clause content comes from the
[CUAD](https://www.atticusprojectai.org/cuad) dataset (CC BY 4.0) plus
hand-authored clauses for APA-specific provisions CUAD under-represents
(`data/apa-gap-fills.json`).

See `docs/mna/workflow-mapping.md` for documents per chapter, clauses, and
glossary terms, and `docs/mna/architecture.md` for the tech stack and file
layout.

## HK banking regulation

Eleven chapters from the regulatory map to recovery and resolution, written for
counsel at a Hong Kong digital bank. Each chapter has a short version and an in-depth note, the key statutory provisions and HKMA
guidance (statute cards carry the official text from Hong Kong
e-Legislation), a counsel's checklist, notes on the IT angle, digital-bank
specifics and pitfalls, and a glossary. Content lives in
`data/banking/stages.json`; `scripts/build_statute_extracts.py` matches
every statute citation against the official text and fails the build if
one does not resolve. Chapter 6 (Technology & outsourcing) also has a
**Vendors** tab: the 27 clauses a vendor, cloud or outsourcing contract needs (including
service parity for a small bank and promotions run with partners),
each with its sources and their legal force (PDPO, HKMA guidelines and SPM
modules, the AML Guideline, the Code of Banking Practice), a lifecycle from
risk assessment to exit, and a negotiation playbook per clause: stance
(must-have or expected), preferred, fallback and red-line positions, original
model wording with bracketed choices, drafting to watch for, answers to vendor
pushback and who signs off a deviation. A review tracker marks each clause
against the contract under review (meets, fallback agreed, gap, not
applicable) with notes, kept in the browser, and exports the review as a
spreadsheet (.csv) or the whole playbook as Markdown. The Vendors tab opens
with a strip of recent additions, then **Main agreement or banking addendum**: each clause is placed in the
provider's main agreement, a banking addendum signed once for every order, or
the agreement with an agent or partner, with the clauses that tie the
addendum to the provider's paper (precedence, online terms, liability,
survival, third-party rights) and a builder that downloads a draft addendum
from the model wording. A **SaaS terms** matrix follows: 16 terms as standard
SaaS or cloud paper usually puts them, what SA-2 and TM-G-1 ask of the bank,
the line to hold and compromise wording. Two more tabs sit beside it. **Materiality** walks one
deployment through SA-2's outsourcing test, the banking-related trigger for
advance discussion with the HKMA and a materiality screen, with a regulatory
condition for signing early, a due-diligence checklist by area (scaled to
the result, with evidence to collect and red flags) and a downloadable note.
**Incidents** sets out
the notification clocks when a critical vendor has an incident (vendor, HKMA,
Cap. 653 Commissioner, SFC and HKMA, customers, PCPD) as a scenario, a chart
and a call sheet. Statute sources in these tools open their official text in
place, and every chapter's checklist takes a note per item, filters open and done
items, and downloads as Markdown or a spreadsheet.

Chapter 9 (Digital assets, wallets & P2P) covers virtual assets, stablecoins
under Cap. 656, tokenised deposits and securities, Project Ensemble and
e-HKD, the Basel cryptoasset capital rules, wallets and the travel rule,
P2P and platform lending under the Money Lenders Ordinance, and Web3. Its
**Activities** tab answers "can the bank do it?" for 19 activities: the
route (licence, registration or HKMA engagement), what the rules require,
launch gates to tick before going live, the regime's status (in force, in
transition, proposed or pilot) and the sources with their legal force,
including SFC guidance, case law and proposals. Ticks stay in the browser
and the shown activities export as Markdown launch notes.

## HK securities regulation

Sixteen chapters through the Securities and Futures Ordinance (Cap. 571), from
the regulatory map to complaints, compensation and failure, written for the
same reader: counsel at a digital bank that deals in securities as an SFC
registered institution, with the HKMA as its frontline supervisor. Chapters 3
to 6 ("The virtual bank's route") start from the bank's product decisions:
how the SFC relates to a virtual bank that adds share trading, wealth
management (with the insurance and MPF regulators alongside) or crypto
trading, each ending in "Go deeper" links to the detailed chapters. The rest
cover regulated activities and the perimeter, licensing and registration,
responsible officers and managers-in-charge, the Code of Conduct, client
assets and financial resources, offers and prospectuses, online platforms and
virtual assets, market misconduct, disclosure of interests and takeovers, and
enforcement. Each has the same tabs as the banking chapters, with notes on what
changes when the firm is a bank. Content lives in
`data/securities/stages.json`; statute cards carry the official text of the
SFO, nine of its rule sets and Cap. 32 (prospectuses), attached by
`scripts/build_statute_extracts.py`. Chapters 4 (share trading) and 5 (wealth
management) have a **Launch kit** tab for Legal at a digital bank adding
these services: the legal route from decision to go-live, Legal's workplan
by workstream, and 12 activity cards each (for example overseas shares,
margin lending, IPOs, fund distribution, robo-advice, insurance, MPF and
Wealth Management Connect) with the route, requirements, launch gates to
tick, traps and sources, exportable as launch notes. It reuses the banking
course's activity kit (`components/banking/ActivityKit.tsx`).

## HK insurance regulation

Twelve chapters through the Insurance Ordinance (Cap. 41), written for counsel
at a digital bank that wants to offer or resell insurance in its app. The
Ordinance has no general exemption for banks: a bank that invites customers
to buy a policy, arranges one or advises on one needs its own Insurance
Authority licence (usually as a licensed insurance agency), and its staff
need individual licences, while the HKMA inspects and investigates that
business under powers the IA has delegated. Chapters 3 and 4 ("The digital
bank's route") cover the choice of distribution model and selling in the
app, each with a **Launch kit**: the legal route, Legal's workplan and
activity cards (agency or broker, referrals, embedded cover, cross-boundary
sales, people, insurer agreements, premiums and the levy, data sharing; then
general and protection cover, VHIS, savings and participating policies,
QDAPs, ILAS, premium financing, self-service and advised journeys,
vulnerable and mainland customers, promotions and after-sale servicing). The
other chapters cover the regulatory map, the perimeter, authorized insurers,
licensing, conduct, investment-linked and savings products, digital sales,
AML/CFT, supervision and redress. Content lives in
`data/insurance/stages.json`; statute cards carry the official text of the
Insurance Ordinance and four of its subsidiary instruments (levy, appointing
insurers, broker companies).

## Canadian banking regulation

Fourteen chapters through the federal rules for a bank in Canada, for the same
reader as the HK courses, with the weight on vendors and third parties.
Canada has no separate licence for a digital bank: it is a bank under the
Bank Act, supervised by OSFI. Chapters 5 to 8 ("Vendors & third parties")
cover OSFI Guideline B-10 (third-party risk), technology, cyber and
operational resilience (B-13, E-21 and OSFI's 24-hour incident reporting),
data, privacy and records (Bank Act ss.238-245, PIPEDA, Quebec), and partners
who deal with customers for the bank (Bank Act s.627.15, CDIC's disclosure
by-law, PCMLTFR agents, anti-spam and contest law). Chapter 5 carries the
**vendor-contract kit** in the same form as the HK one: 42 clauses with
sources, legal force and a negotiation playbook with model wording, the
banking addendum builder, a SaaS terms matrix against B-10 and the Bank Act,
and a **crosswalk from the Hong Kong kit** that shows which HKMA-driven
clauses Canada still needs (and on what source), which it puts in statute,
which it softens or drops, and what it adds. Chapter 5 also has a **Risk &
criticality** screen for one arrangement under B-10, with due diligence by
area, and chapter 6 the incident clocks for a critical vendor's incident
(OSFI, the Privacy Commissioner, individuals, Quebec's CAI, Payments Canada,
and the Critical Cyber Systems Protection Act once in force). Chapter 5's **New
IT vendor** tab is counsel's checklist for taking on an IT vendor: 66 steps in
nine phases from intake to exit, narrowed by a profile of the deal, each with
owners, file evidence, sources and their legal force, and links to the clause
cards and the addendum builder (which the profile can set up). It adds the
general law an IT deal runs into (Copyright Act assignments and moral rights,
BIA and CCAA stays and licence protection, Competition Act s.45 no-poaching,
Part XIII and Reg. 105 withholding, Quebec's privacy Act and Civil Code, and
the leading contract cases), with nine matching clauses in the kit; ticks and
notes export as Markdown or CSV (`components/banking/OnboardingKit.tsx`,
`lib/onboardingExport.ts`). Chapter 12, **Advertising & promotion**, sets out
the rules for a bank's ads, messages, offers and partner content: the Bank
Act's advertising standard and disclosure triggers (ss.627.14, 627.63,
627.85-627.91 and SOR/2021-181), the Competition Act's deceptive-marketing
rules, CASL and the telemarketing rules, the CDIC by-law, s.983 on bank names,
insurance promotion, and Quebec's French-language and consumer rules. Its
**Ad review** tab reuses the checklist tool (with its own labels and saved
state) for signing off one piece: 64 steps in nine phases, narrowed by what
the piece promotes, says, where it runs, who sees it and who makes it, with
model wording where it helps. Content lives
in `data/ca-banking/stages.json`. Statute cards carry the text of the Bank
Act, PIPEDA, the PCMLTFA and its regulations, the CDIC Act and by-laws and
other federal instruments from the Justice Laws consolidated XML
(`scripts/extract_justice.py`, refreshed weekly by
`.github/workflows/refresh-caleg.yml` into `data/caleg/`); the extracts are
not the official version and link to it. The shared vendor tools read the
course's storage prefix and labels from `components/banking/ModuleContext.tsx`
and the kit data, so the HK pages are unchanged.

## Open source & software IP

Sixteen chapters on the law of software for counsel at a bank or fintech in the
United States, with a **Hong Kong** tab on every chapter (the same subject under
Hong Kong law: the short version, sections in depth, ordinance cards with
e-Legislation text, and what the HKMA and the PCPD add for a Hong Kong bank;
`components/software-ip/HongKongTab.tsx`, field `hongKong` in the chapter data;
the checked points are in `docs/software-ip/hong-kong-facts.md`) and short
notes at the end of each chapter on what differs in the EU, the UK and Canada. Chapters 1 to 6 cover the rights in code
(copyright, ownership of code written by staff, contractors and vendors,
patents, trade secrets and trademarks); chapters 7 to 10 explain open source
licences (how they work, then the permissive, copyleft and network-copyleft
families and source-available licences); chapters 11 to 16 cover practice
(using open source, releasing code and contributing, deals and vendor
contracts, AI-generated code and models, disputes, and chapter 16, product
counsel's work from a feature's first brief to after launch). Every chapter also
has a **With the product team** card: what product counsel asks and tells
product managers, designers, engineers and marketing. Chapter 7's **Licence
finder** (`components/software-ip/LicenceFinder.tsx`) takes a licence and the
ways the bank uses the code and shows what the licence asks, with the
licence's own words one tap away, whether two licences can be combined in one
program, and a Markdown note to download. Chapters 11 to 13 and 16 carry checklists
built on the shared checklist tool: an **OSS review** for one component, a
**Release** checklist for publishing code or contributing, a
**Diligence** checklist for acquisitions, in-licensing, SaaS and outsourced
development, and a **Feature review** for one new product feature, each narrowed by a profile, with owners, evidence, sources and
model wording, exported as Markdown or CSV. Content lives in
`data/software-ip/stages.json`. Statute cards carry the text of the cited U.S.
Code sections from GovInfo's annual edition (`scripts/extract_uscode.py`, run
monthly by `.github/workflows/refresh-usleg.yml` into `data/usleg/`), a few
California code sections, the Hong Kong ordinances the Hong Kong tabs cite,
and the Canadian copyright and patent statutes; licence cards carry licence texts from the SPDX License List
(`scripts/extract_licences.py` into `data/licences/`).

**The Desk** (`/software-ip/desk/`, `components/desk/`) is interview practice:
questions a panel might put to counsel at a digital bank or fintech, answered
only in the site's own sentences and only from what the reader has read. The
browser notes a section once it has been on screen long enough to skim, and a
provision once its card is open (`lib/seen.ts`, `components/ui/SeenTracker.tsx`);
a section whose text changes counts as unread again. Each question offers three
lengths, cues or line-by-line reveal, optional choices, follow-ups and a box for
the reader's own words, with pins, a Markdown download, a search of what has
been read, and backup and restore between devices. Nothing is scored or timed,
and colleagues' questions in the reading view stay off unless the reader turns
them on. The questions live in `data/software-ip/desk.json`; each answer line
is a quote that `scripts/check_desk.py` matches to exactly one sentence of a
chapter, and the deploy fails if one stops matching.

## Privacy — DataGuard

A self-contained HTML training game: the learner acts as a company's data
protection lead and decides 20 cases drawn from public GDPR enforcement
decisions, across five departments. It lives at
`public/privacy/dataguard/index.html` and was imported unchanged, with its
git history, from the former `learning-GDPR` repository.

## Disclaimer

This is an **educational** site, not legal advice. Clause text is excerpted
from public datasets or hand-authored as illustrative examples; case
scenarios are simplified from public regulator decisions. Real matters
involve jurisdiction-specific facts and qualified counsel.

## Local development

```bash
npm install
npm run dev          # http://localhost:3000
npm run build        # static export to ./out/
```

On GitHub Pages the site lives under `/<repo-name>/`. The deploy workflow
passes that prefix to the build as `PAGES_BASE_PATH` (read in
`next.config.js`); locally it is empty, so the site serves from `/`.

## Security

- Dependencies are pinned to exact versions (`package.json`, with
  `package-lock.json` installed by `npm ci`). Next.js's own copy of PostCSS is
  replaced with the project's patched one (`overrides`).
- Workflow actions are pinned to full commit SHAs, with the release tag in a
  comment; to update one, look up the new tag's commit and change both.
- `scripts/extract_hkel.py` parses legislation XML with `defusedxml`,
  installed from `scripts/requirements-hkel.txt` with `--require-hashes`.
- `vercel.json` sends security headers on Vercel (a content security policy
  that allows only this site's own files, no framing, `nosniff`, a strict
  referrer policy). GitHub Pages cannot send custom headers.

## Refreshing CUAD clauses (M&A)

`public/clauses.json` holds up to 3 deduped CUAD excerpts for each of 16
categories. It is produced by `scripts/extract_cuad.py`, which reads
`chenghao/cuad_qa` (a parquet mirror of CUAD-QA) from Hugging Face.

The GitHub Actions workflow `.github/workflows/extract-cuad.yml` runs the
script on demand (`workflow_dispatch`, from the Actions tab) or whenever the
script changes, and commits the refreshed file back to the branch. Nothing
needs to be installed locally.
