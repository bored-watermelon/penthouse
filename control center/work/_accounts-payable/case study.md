---
title: Unifying accounts payable in JusBiz
timeline: 10 weeks
contributors: 1 Product Designer, 1 Product Manager, 3 Developers
contribution: Pitch, Research, UX Research and User Interviews, Theming system
---

---

<!-- TODO(sneha): add timeline, contributors and contribution to the frontmatter. The sources show research from mid-Oct 2026 and the rebuild on 1 Dec 2026; who else worked on it, and what was your contribution line? -->

## TL;DR

_In short_

JusBiz is Juspay's spends product. This module takes a purchase from "I need this" to "the vendor is paid", for finance and ops admins, while Zoho Books stays the ledger.
I replaced a list per document type with **one pipeline where the request is the spine**: quotes, orders, deliveries, bills and payments all hang off it.
I designed it in Figma, built a clickable version in Lovable, and then rebuilt it with Claude Code on one status model. The rebuild closed the four gaps from the design review feedback in seven captured iterations.

<!-- TODO(sneha): your role and the timeline, in one line, to finish the TL;DR. -->

> One question per screen: what is this purchase waiting for, and is it waiting on me?

[IMAGE: 07-fixes/pipeline-requests.png | The Requests stage after the last iteration: stat cards filter the list, the ID is pinned left and the one next action is pinned right.]

<!-- RECORDING (uncomment once media/recordings/request-draft-to-paid.mp4 exists):
[VIDEO: recordings/request-draft-to-paid.mp4 | One request from draft to paid. The strip at the top moves step by step, and the Now card always offers one primary action.]
-->

## Product Context

_Some Overview_

JusBiz tracks the money before it leaves. Zoho Books stays the ledger and makes the final payment, so JusBiz handles everything up to it: the request, approvals, quotes, the order, receiving and matching the bill.
Finance and ops admins raise most requests today. Employees may raise them later, as another request type.

> JusBiz is the work view. Zoho stays the record.

[IMAGE: 07-fixes/home.png | Home opens on what needs you, with the pipeline and the money that's due underneath. It replaced an Inbox that showed only approvals.]

## Problem Statement

[STATEMENT]
{Finance and ops admins | User} are {responsible for getting what the company buys approved, received and paid correctly. | User Role}
They need {one place that shows where each purchase is and what it's waiting for | User Need}
so they can {act on the next step without rebuilding the story from five different lists. | Goal}
[/STATEMENT]

### What was happening before

The existing flow barely helped. Friends outside finance understood Ramp and Mercury straight away, but not JusBiz.
I walked through today's JusBiz end to end and logged what broke. Two findings show the pattern: the product mirrored accounting records instead of the work.

| What I found in today's JusBiz                                                                                    | What the rebuild does instead                                                                                                             |
| ----------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------ | ----------------------------------------------------------------------------------------- |
| A bill showed "Partially paid" while its approval was still "Pending". Could a bill be paid before it's approved? | One status model decides what each status allows. Record payment only appears once the bill is matched and, at ₹50,000 or more, approved. |
| Both vendor quotes on one request were "Approved", with no winner. Could both become orders?                      | Quotes are compared side by side, and you award one vendor. A request can only have one awarded vendor.                                   |
| [IMAGE: 00-lovable/legacy-purchase-requests.png                                                                   | Before: one list per document type. Following one purchase meant opening five lists.]                                                     | [IMAGE: 07-fixes/pipeline-drafts.png | After: one pipeline, with the request's stage as the tab and the next action on the row.] |

<!-- TODO(sneha): your notes say 26 findings; the source I found (PRODUCT-CONTEXT.md) lists 22: F01–F13 on JusBiz and F14–F22 on Ramp, Mercury and Zoho. Which number is right, and where are the other 4? -->
<!-- TODO(sneha): the "friends outside finance" test is only recorded as an anecdote. How many people, and what did you ask them? -->
<!-- CONFIDENTIAL: these findings describe weaknesses in a live Juspay product. Decide whether to keep them specific or anonymise them as themes. -->

## Research

_What the references get right_

I walked through Ramp, Mercury and Zoho Books live, then today's JusBiz. The short version: Ramp and Mercury show you **work**, Zoho Books shows you **records**. JusBiz sits in front of Zoho, so its job is to be the work view.

| Ramp                                                                                                           | Mercury                                                                                                          | Zoho Books                                                                                                             |
| -------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| Organised by next action, not by document. The row's verb changes with the state (Review → Approve → Receipt). | Tasks with counts, three stat cards, and the list stays in view beside the detail, so you never lose your place. | The ledger finance trusts: GST and TDS, the chart of accounts, the audit trail and the final payment.                  |
| The lifecycle is the navigation: tabs with counts.                                                             | Payment runs, and tracking that continues past "sent" into failed or returned.                                   | Hard blocks on a duplicate bill number and on billing more than was ordered. Worth adopting; not in the prototype yet. |
| What I left: the same invoice billed twice on one PO went through.                                             | What I left: no request and no PO, and no warning when bank details changed.                                     | What I left: about 20 fields on a PO form, and a PO shown "Closed" while ₹6,000 was still owed on it.                  |

<!-- TODO(sneha): where does the 134-journey map live? journeys/INDEX.md and PRODUCT.md weren't in ~/Downloads/account-pp. If you can share it, it goes here as an image. -->

[IMAGE: figma/teardown-jusbiz.png | My teardown of today's navigation: 14 places to go, and 6 lists to follow one purchase. I kept the procure-to-pay order, but as stages of one flow.]

<!-- CONFIDENTIAL: the Zoho walkthrough used a test org with a real-looking name. The competitor criticisms come from demo and test orgs; phrase them as observations, not claims about the products. -->

## The Real Lifecycle

_It isn't a straight line_

Approvals can sit at the request, the order and the bill. Quotes are skipped for a preferred vendor. Deliveries and payments come in parts. Every one of these breaks a simple left-to-right flow.

[IMAGE: diagrams/lifecycle.png | The lifecycle I designed against. Dashed steps can be skipped; the notes underneath are where real purchases leave the straight line.]

The request page draws the same seven steps. A skipped step is drawn dashed with its reason, so nobody wonders whether quotes were forgotten.

[IMAGE: 07-fixes/request-detail-skipped-steps.png | A preferred-vendor request: Quotes shows as skipped with "Preferred vendor" instead of sitting empty, and the Now card asks for the one thing the order needs.]

<!-- FIGMA EXPORT (uncomment once media/figma/inbox-end-to-end.png exists; frame "Inbox · end to end with an anchor", node 3658:3236). Exported, but on hold: it shows real vendor brands (Featherlite, Godrej, Orbit Infotech) and is too wide to read whole. Crop one or two states, or mask the names, before uncommenting.

[IMAGE: figma/inbox-end-to-end.png | The Figma version of the same eight steps, each seen by the person who acts.]
-->

[BREAK: Let's get into the decisions.]

## Key Decisions

_The calls that shaped it_

### The request is the spine

**The question:** what is the one object a person follows?
**What I considered:** a list per document (requests, quotes, orders, GRNs, bills), or one object that carries all of them.
**What I chose:** the request. Every child document shares its number: PR-000340 → RFQ-000340 → PO-000340 → GRN-000340-1 → BILL-000340-1 → PAY-000340-1.
**What it cost:** a bill that never had a request (rent, power) has no spine. Those live in Accounting as direct bills.

| Before                                         | After                                                                                                |
| ---------------------------------------------- | ---------------------------------------------------------------------------------------------------- | -------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| [IMAGE: 00-lovable/request-detail-requests.png | Before: the summary, items, documents and activity all had equal weight, so the page had no anchor.] | [IMAGE: 07-fixes/request-detail-requests.png | After: the strip says where it is, the Now card says what it's waiting for, and the documents sit in tabs.] |

### Identity is three axes, not a list of personas

**The question:** who can approve, and who sees what?
**What I chose:** each person has a desk (finance, ops), whether they manage people, and which budgets they own. Approvers come from the org graph: L1 is the owner's manager, L2 is the CFO at ₹1,00,000 or more, and bills of ₹50,000 or more go to the budget owner.
**What it cost:** a persona switcher is still needed to demo it. Nothing yet lets you create a user with these axes.

[IMAGE: 07-fixes/persona-switcher.png | The switcher is only a demo device. Each persona is a person in the org graph, so "who approves this" is worked out, not hard-coded.]

### One pipeline, with stat cards as filters

**The question:** a list per document type, or one list of purchases?
**What I chose:** one Purchases pipeline with seven stages. Each stage has stat cards that filter the list and select the rows they count. Orders live in the pipeline, so there's no separate My Orders.
**What it cost:** someone who only cares about bills has to know they're in Billed. Accounting gives them that view.

| Before                                 | After                                                                                                           |
| -------------------------------------- | --------------------------------------------------------------------------------------------------------------- | ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------- |
| [IMAGE: 00-lovable/pipeline-drafts.png | Before: the pinned action column clipped content, and the cards said "nothing needs attention" while rows did.] | [IMAGE: 07-fixes/pipeline-drafts.png | After: each card carries the IDs it counts and a quick-select link, and the table drops low-priority columns before anything gets covered.] |

<!-- RECORDING (uncomment once media/recordings/stat-card-filters.mp4 exists):
[VIDEO: recordings/stat-card-filters.mp4 | Stat cards as filters: one click from 10 drafts to the 3 ready to submit, then "Select 3 to submit".]
-->

<!-- RECORDING (uncomment once media/recordings/stat-card-filters-before.mp4 exists):
| Before | After |
| --- | --- |
| [VIDEO: recordings/stat-card-filters-before.mp4 | Before: "Submit all" only selected the rows.] | [VIDEO: recordings/stat-card-filters.mp4 | After: the card selects what it counts, and the review states the total.] |
-->

### Accounting is the source of truth for bills and payments

**The question:** where do bills live if the pipeline already shows them?
**What I chose:** Accounting holds Bills and Payments, so it can grow to cover every company bill: utilities, reimbursements and vendors. The pipeline's last stage shows a request-level summary that links into Accounting.
**What it cost:** a bill shows up in two places. Both read the same record, so they can't disagree.

[IMAGE: 07-fixes/accounting-bills.png | Accounting lists every bill, including rent and power that never had a request, alongside the ones that came through the pipeline.]

### Vendors and Configuration are separate sections

**The question:** should master data sit inside the module that uses it?
**What I chose:** Vendors and Configuration (branches, cost centres, accounts, items, taxes, payment terms) are their own sections. Which sections someone sees comes from the permissions given when they're created.
**What it cost:** one more item in the sidebar for people who set things up once and rarely come back.

| Before                                 | After                                                                  |
| -------------------------------------- | ---------------------------------------------------------------------- | ------------------------------------ | -------------------------------------------------------------------------------------------------------------------- |
| [IMAGE: 00-lovable/masters-vendors.png | Before: "Add vendor" did nothing, and search only matched exact text.] | [IMAGE: 07-fixes/masters-vendors.png | After: 1,240 vendors with typo-tolerant search, KYC status as a chip, and the same guided bulk bar as the pipeline.] |

### "Add" flows open as a centred modal, with a stepper when they're long

**The question:** drawer, page or modal for adding a vendor, an item, an account or a branch?
**What I chose:** a centred modal. Multi-step ones get a stepper on top and a review step at the end.
**What it cost:** a long vendor form doesn't fit in one screen, which is why it became three steps.

[IMAGE: 07-fixes/add-vendor-stepper.png | Adding a vendor: the GSTIN is checked as you type, and the last step reviews everything before it's saved.]

<!-- RECORDING (uncomment once media/recordings/add-vendor-stepper.mp4 exists) and add-vendor-before.mp4:
| Before | After |
| --- | --- |
| [VIDEO: recordings/add-vendor-before.mp4 | Before: "Add vendor" did nothing.] | [VIDEO: recordings/add-vendor-stepper.mp4 | After: three steps and a review, with the GSTIN checked as you type.] |
-->

### A dashboard instead of an Inbox

**The question:** what should someone see first?
**What I considered:** an Inbox with actionable items only. That was my earlier direction.
**What I chose:** a dashboard. "Needs you" sits on top, with the pipeline counts and the money that's due underneath.
**What it cost:** the Home list is less focused than an Inbox of approvals.

<!-- TODO(sneha): what made you move from the Inbox to the dashboard? No source records the reason, and an interviewer will ask. -->

### Parsed documents land in one place

**The question:** when bills and delivery notes arrive by email, where does someone check them?
**What I chose:** one Parsed documents page. Each document opens beside the request it was matched to, with a confidence score that a person approves or rejects. Delivery notes never attach on their own.
**What it cost:** one more place to check. The sidebar shows a count so it isn't forgotten.

[IMAGE: 07-fixes/parsed-documents.png | Every bill and delivery note read from email, each next to its proposed match and the reasons behind its score.]

### Drawers are retired; rules decide where things open

**The question:** with drawers gone, what opens where?
**What I chose:**

- a record you act on, one of many → its own page, with the queue kept on the left;
- reading a document against data → a full-width split;
- a short input or confirmation → a dialog;
- creating something → a full-page form, or a centred modal for "Add".

**What it cost:** more page changes than a drawer. ↑ ↓ and j/k move through the queue to make up for it.

<!-- TODO(sneha): this is my reading of your notes, not rules you wrote down. Do they match what you had in mind? -->

[IMAGE: 07-fixes/request-detail-approver.png | A record page with the queue on the left: after approving, the page moves straight on to the next request.]

### Does Inventory belong?

**The question:** should AP track stock levels?
**What I chose:** not yet. Ops admins won't update stock by hand, so the numbers would drift. Pantry and stationery restock cycles might be the exception.

[IMAGE: 07-fixes/configuration-cost-centres.png | Configuration covers what purchasing needs (cost centres, items, accounts) but not stock. Item templates describe what you buy, not how much is on the shelf.]

## Evolution

_How it got here_

This went through five stages, and the first four each changed my mind about something.

- **Mid–late Oct 2026 · Research and Figma.** Three directions: "One purchase, one thread", "Clear the queue" and "Review, don't do", plus a hybrid. Then a review said a page "has no anchor", and I answered with annotated iterations and a vertical spine.
- **19–22 Oct · A nav lab** with six competing structures over one request store. Identity became desk × manages people × owns budget.
- **28–30 Oct · The PRD and a Blend prototype** with one pipeline and a "Needs you" home.
- **8–12 Nov · Lovable.** A procurement workspace, a new-request form, a full request page, and the per-document lists hidden from the sidebar.
- **Design review feedback** asked for bulk actions, pickers for thousands of options and split views. I also found the demo data contradicting itself. The rebuild answered both.

<!-- TODO(sneha): your notes name nav options A–D ("follow the document", "work queues first", "operate vs configure", "shared core plus module stacks"). Figma has A/B/C directions (node 2872:6620) under different names, and no D. Which set belongs here? -->
<!-- CONFIDENTIAL: the Lovable app carries internal project names (Xyne Flow and others) and Figma node IDs. None are shown here. -->

[ITERATIONS: The Drafts stage, tag by tag | horizontal]

[ITERATION: v0 · Lovable | baseline | 00-lovable/pipeline-drafts.png]
The build the design review feedback was given on. Logic lived in components, so the buttons, banners, bulk rules and seed data each decided for themselves what a status allowed.

[ITERATION: 1 · Rebuild | accepted | 01-rebuild/pipeline-drafts.png]
One status model and one engine. Seed data is played through the same engine, so documents, dates and amounts always agree with the status.

[ITERATION: 2 · Lifecycle | accepted | 02-lifecycle/pipeline-drafts.png]
The strip, the Now card and stage-aware labels. Part deliveries and part payments stopped being statuses.

[ITERATION: 3 · Bulk | accepted | 03-bulk/pipeline-drafts.png]
The guided bulk bar and quick-select on every stat card.

[ITERATION: 4 · Pickers | accepted | 04-pickers/pipeline-drafts.png]
1,240 vendors, typo-tolerant search and suggestions before typing.

[ITERATION: 5 · Split view | accepted | 05-split-view/pipeline-drafts.png]
Quote comparison, bill matching and parsed documents as side-by-side views.

[ITERATION: 6 · Polish | accepted | 06-polish/pipeline-drafts.png]
Tables fit the window instead of hiding content under the pinned column. All 16 known issues are closed.

[ITERATION: 7 · Fixes from a dry run | accepted | 07-fixes/request-detail-requests.png]
Scripting the draft-to-paid recording found three more problems: two different "left in budget" figures on one page, no way to add a bill by hand, and form labels screen readers couldn't read. Now the header and the card agree.

[/ITERATIONS]

<!-- FIGMA EXPORT (uncomment once media/figma/finding-the-anchor.png exists; frame "Drafts · finding the anchor", node 3649:2466). Exported, but on hold: check the sidebar footer for a real email address and crop to two or three attempts so the annotations are readable.

[IMAGE: figma/finding-the-anchor.png | After "the eye doesn't know where to look": eight annotated attempts at an anchor, each with reading-order markers.]
-->

## Deep Dive: The Bulk Bar

_From a verb list to a guided bar_

My first bar gave every verb equal weight, which made choosing hard work. The guided bar answers "what can I do with this selection?" instead: it sums up what you picked, counts each action, and leads with one.

[ITERATIONS: Selecting a mix of drafts | vertical]

[ITERATION: Lovable · every verb at equal weight | rejected | 00-lovable/bulk-bar-drafts.png]
Submit, remind, reassign and discard all looked the same, and nothing said how many rows each one would touch.

[ITERATION: Guided bar · hover shows reach | accepted | 03-bulk/bulk-bar-hover.png]
Chips sum up the selection ("2 ready to submit · 1 sent back · 1 incomplete"). Labels carry counts, and hovering an action highlights the rows it will act on.

[ITERATION: "Do both" | accepted | 03-bulk/bulk-bar-do-both.png]
As CFO, selecting all 8 pending requests offers "Approve 3 and nudge approvers 5", because those two actions split the selection with no overlap.

[ITERATION: The combined review | accepted | 03-bulk/bulk-review-do-both.png]
Before anything that approves or moves money, the review lists each group, the amounts, and every skipped row with its reason.

[/ITERATIONS]

> The busiest verb isn't the most important one.

My first guided bar made "Remind owners 4" the primary in Drafts, because it fit every row. That's the equal-weight problem again in a new form. I re-ranked it: consequential actions lead, and log-only ones (remind, nudge, chase) never do.

| Before                                 | After                                          |
| -------------------------------------- | ---------------------------------------------- | ------------------------------------ | ---------------------------------------------------------------------------------------------------------------- |
| [IMAGE: 00-lovable/bulk-bar-drafts.png | Before: five verbs, no counts and no ranking.] | [IMAGE: 07-fixes/bulk-bar-drafts.png | After: "Submit 2" leads, reminders sit behind it, and destructive actions wait in More under "Can't be undone".] |

<!-- RECORDING (uncomment once media/recordings/guided-bulk-bar.mp4 exists):
[VIDEO: recordings/guided-bulk-bar.mp4 | The bar reacting to a mixed selection: chips, counts, hover reach, then the review.]
-->

<!-- RECORDING (uncomment once media/recordings/guided-bulk-bar-before.mp4 exists):
| Before | After |
| --- | --- |
| [VIDEO: recordings/guided-bulk-bar-before.mp4 | Before: the same four drafts, every verb at equal weight.] | [VIDEO: recordings/guided-bulk-bar.mp4 | After: the bar sums up the selection and leads with one action.] |
-->

## Deep Dive: Picking From 1,240 Vendors

_State by state_

The design review feedback asked for dropdowns that work with thousands of options. Search wasn't the whole problem: with 1,240 vendors, people need to be told who fits before they type, and why a vendor they found can't be used. Otherwise they add the same vendor twice.

[ITERATIONS: The vendor picker | vertical]

[ITERATION: Before typing | accepted | 04-pickers/vendor-picker-open.png]
Vendors suited to these items, ranked by past orders of the same items, with the last price paid and its date.

[ITERATION: Typing with a typo | accepted | 04-pickers/vendor-picker-search-infotek.png]
"infotek" finds Orbit Infotech. The search is written by hand: up to one typo from 4 letters, two from 7.

[ITERATION: Found, but can't be used | accepted | 04-pickers/vendor-picker-ineligible.png]
Ineligible vendors stay visible, greyed, with the reason and a next step ("Request KYC", "Resend invite").

[ITERATION: No match | accepted | 04-pickers/vendor-picker-no-match.png]
"Did you mean…", "Add as a new vendor" (the stepper opens prefilled and nothing typed is lost), or invite by email.

[ITERATION: Pasting a GSTIN | accepted | 04-pickers/vendor-picker-gstin.png]
The length and check digit are checked as you type. A known GSTIN names its vendor; an unknown valid one offers Add or Invite.

[ITERATION: Browse beside the form | accepted | 07-fixes/vendor-browse-split.png]
"Browse all 1,240 vendors" opens the full list next to the form, not in a drawer, so the form keeps its state.

[/ITERATIONS]

| Before                                              | After                                                                 |
| --------------------------------------------------- | --------------------------------------------------------------------- | ------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| [IMAGE: 00-lovable/vendor-picker-search-infotek.png | Before: 14 vendors, exact-match search, and "infotek" found nothing.] | [IMAGE: 07-fixes/vendor-picker-search-infotek.png | After: matches are highlighted and ranked, with a count, GSTIN, city and terms on each row.] |

<!-- RECORDING (uncomment once media/recordings/vendor-picker.mp4 exists):
[VIDEO: recordings/vendor-picker.mp4 | Start from a suggestion, search with a typo, hit an ineligible vendor, then paste a GSTIN.]
-->

<!-- RECORDING (uncomment once media/recordings/vendor-picker-before.mp4 exists):
| Before | After |
| --- | --- |
| [VIDEO: recordings/vendor-picker-before.mp4 | Before: 14 vendors, and "infotek" found nothing.] | [VIDEO: recordings/vendor-picker.mp4 | After: suggestions first, typos forgiven, and a reason for every vendor you can't use.] |
-->
<!-- FIGMA EXPORT (uncomment once media/figma/vendor-picker-states.png exists; frame "Vendor picker · choosing from 1,000s of vendors", node 3746:5815). Exported, but on hold: it shows real vendor brands (Featherlite, Godrej, Orbit Infotech) and is too wide to read whole. Crop one or two states, or mask the names, before uncommenting.

[IMAGE: figma/vendor-picker-states.png | The picker states as I first drew them in Figma.]
-->
<!-- CONFIDENTIAL: the 1,213 generated vendor names ("Meridian Infotech" and similar) could coincide with real businesses. Check the shots before publishing. -->

## Deep Dive: Matching Parsed Documents

_A score you can argue with_

A bare "92% match" asks for trust. So the score is the sum of named reasons, each with its points, and the fields behind each reason are highlighted on the document.

- **Bills:** the sender's GSTIN matches the PO vendor +35; it quotes our PO number +30; the amount matches goods received +25; it's dated after the goods arrived +10.
- **Delivery notes:** from the PO vendor +40; quotes the PO +30; the quantity fits what's still due +22.

[IMAGE: 05-split-view/parsed-documents-warning.png | A bill that scores 100% and still carries a warning: the delivery recorded damaged goods, but the bill charges in full. Warnings don't change the score, but they stop it from reading as safe.]

| Before                                            | After                                                                                                |
| ------------------------------------------------- | ---------------------------------------------------------------------------------------------------- | ------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| [IMAGE: 00-lovable/request-detail-bill-review.png | Before: bill review in a small pop-up that covered the documents, so matching was done from memory.] | [IMAGE: 07-fixes/bill-match-split.png | After: the bill on the left, the order and receipt line by line on the right, with a check on each line.] |

| Before                                      | After                                                    |
| ------------------------------------------- | -------------------------------------------------------- | ----------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| [IMAGE: 00-lovable/quote-compare-dialog.png | Before: quote comparison in a dialog, with totals only.] | [IMAGE: 07-fixes/quote-compare-dialog.png | After: quote documents on the left and a line-by-line grid on the right, with the lowest per line in green and Award per vendor.] |

The divider remembers its position, the view becomes tabs below 1280px, and F6 moves between the panes.

<!-- TODO(sneha): you explored bands (Strong / Possible / Not sure) with the % only on hover. The build shows the % and the reasons. Which one do you want the case study to stand behind? -->
<!-- RECORDING (uncomment once media/recordings/bill-match-split.mp4 exists):
[VIDEO: recordings/bill-match-split.mp4 | Matching a bill in split view: read the warning, check line by line, then match or raise a debit note.]
-->

<!-- RECORDING (uncomment once media/recordings/bill-match-before.mp4 exists):
| Before | After |
| --- | --- |
| [VIDEO: recordings/bill-match-before.mp4 | Before: bill review and quote comparison in small dialogs over the documents.] | [VIDEO: recordings/bill-match-split.mp4 | After: the document beside the data, line by line.] |
-->

## How I Built It

_Figma → Lovable → Claude Code_

| Tool        | What it was good for                                                                          | What it couldn't do                                                                                                  |
| ----------- | --------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| Figma       | Directions, the lifecycle, annotated iterations and picker states, side by side on one board. | Show what happens across 50 requests at once, or with 1,240 vendors.                                                 |
| Lovable     | A clickable build fast enough to review with real flows.                                      | Keep its rules in one place. Each screen decided for itself what a status allowed, so the build contradicted itself. |
| Claude Code | A rebuild on one status model, with each iteration tagged, screenshotted and logged.          | Decide anything. Every rule, threshold and trade-off came from my notes or was checked with me.                      |

**What I decided:** the request as spine, the three identity axes, the seven stages, the thresholds, the where-things-open rules, the guided bar's ranking, the confidence reasons and the UI rules (one accent, tinted chips, pinned ID and action).
**What AI did:** wrote the code, played the seed data through the engine, captured the screenshots at the same viewport every time, and kept the decision log. When its first guided bar ranked a reminder first, I caught it and we re-ranked.

<!-- TODO(sneha): why did you move from Figma to Lovable, and from Lovable to Claude Code? Your reasons, in a line each. -->

[IMAGE: 01-rebuild/request-detail-requests.png | The first rebuild already took its buttons from the status model, so later iterations could change the screens without re-deciding the rules.]

## What I Cut

_And why_

| Cut                                                            | Why                                                                       |
| -------------------------------------------------------------- | ------------------------------------------------------------------------- |
| The per-document lists (requests, quotes, orders, GRNs, bills) | One pipeline replaces them, and they didn't link to their requests.       |
| The simulated "Approve and pay"                                | Zoho moves the money. JusBiz records the payment.                         |
| The scripted Zoho failure (every second row failed)            | Retry sync now only appears on rows that really failed.                   |
| The Assistant, Workflows, Agents and Integrations              | Out of scope for AP.                                                      |
| Splitting a request's items across vendors                     | A request still has one order. Supporting several would change the spine. |
| The ₹30,000 per-line rule for skipping quotes                  | My notes say quotes are compared unless a vendor is preferred.            |
| Dragging one sidebar stage onto another to split               | Hard to discover. It became a split button.                               |

<!-- TODO(sneha): multi-vendor splits — known limit, or something to show as next? -->
<!-- TODO(sneha): was the ₹30,000 per-line limit a real policy you want back as a per-org setting? -->

[IMAGE: 07-fixes/split-view-stages.png | The stage split kept its purpose but lost the drag: two stages side by side, opened from a button.]

## Success Measures

_How I'd know it worked_

There's no launch data yet, so these are proposals, not results.

| Measure                                           | Why it matters                                          | How to collect it                                         |
| ------------------------------------------------- | ------------------------------------------------------- | --------------------------------------------------------- |
| Time from bill received to matched                | The core job of the Billed stage.                       | Timestamps on the parsed bill and the match.              |
| Share of parsed documents confirmed without edits | Tells me whether the confidence reasons can be trusted. | Match actions vs "Not this request".                      |
| Approvals waiting past their SLA                  | Approvals are where purchases stall.                    | Days waiting per approval step, already shown on the row. |
| Duplicate vendors created                         | The picker exists to prevent them.                      | New vendors that share a PAN with an existing one.        |
| Bulk actions with skipped rows                    | Shows whether the guided bar picks the right action.    | Eligible vs skipped counts from each review.              |

[IMAGE: 07-fixes/approve-dialog-budget.png | The approve dialog shows the amount and budget impact ("puts Workplace over budget by ₹6,700"). Time to approve is one of the things I'd watch.]

## Open Questions and What's Next

- **Native payments and reconciliation.** Payment is already its own step with its own record, so paying from JusBiz could slot in without a redesign.
- **Employee-raised requests,** as another request type on the same spine.
- **Inventory,** only if pantry and stationery restock cycles prove worth it.
- **Confidence bands or percentages,** and whether automation is earned vendor by vendor.
- **Several orders per request,** for items split across vendors.

<!-- CONFIDENTIAL: native payouts (and earlier explorations of paying vendors by virtual card) are unreleased plans. Decide how much of "what's next" can be public. -->

[IMAGE: 07-fixes/record-payment-stepper.png | Recording a payment is already a step of its own, so a native payout could replace it without moving anything else.]

## Pausing to Reflect

_Some Key Moments_

Since this was a very long and intensive project, I tried to look back on the things that I would've done differently. I'd start from the status model, not the screens. Every gap in the design reviews traced back to that: the CTAs, summary banners and bulk rules.
[IMAGE: 07-fixes/request-detail-approver.png | The approver's view of a request. The Approve button, the budget warning and the bulk bar all read the same rule.]
