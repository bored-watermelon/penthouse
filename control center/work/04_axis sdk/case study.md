---
title: Designing for Merchant Apps to Manage Co-Brand Credit Cards
timeline: 6 weeks
contributors: 1 Product Designer(Me), 1 Product Manager, 4 Developers
contribution: Research, End-to-end design, Theming system
---

## TL;DR

_In short_

Banks partner with multiple merchants to provide co-brand credit cards. Axis Bank wanted to distribute a white-label SDK to all its partner merchants(starting with Scapia) so that the cardholders can use and manage their cards from the merchant app.

[VIDEO: 01-scapia-in-app | Edge-[0, 0]]

## Product Context

_Some Overview_

**Axis Bank, the issuing bank** approves you as a cardholder, sets your limit and sends the bill. **Scapia, the partner brand** sells the card to its own customers and wraps its rewards around it.

Axis Bank has a lot of such partners - Flipkart, Airtel, IndianOil, IndiGo and more. In September 2026, it launched **Scapia Axis Bank Credit Card**.

### Problem Statement

[STATEMENT]
{Cardholders | End user | purple} want to {check, pay and control their card inside the app they already use. | User Need | purple}
{Partners like Scapia | Brand | green} want {card features that feel like their own app, without needing a card team. | Brand Need | green}
{Axis Bank | Bank | blue} wants {one product for every partner, with its security never compromised. | Bank Need | blue}
[/STATEMENT]

> One SDK that Axis can hand to every co-brand partner, styled to each partner's brand so it feels native in their app.

## Previous Solution

_How it worked before_

Before this, a partner who wanted card features in its app had two options.

1. **Send people to the bank's app or open a web deep link.** Cheap for the partner, but the cardholder downloads a second app, logs in again and lands in a brand they never chose.
2. **Build it on the bank's APIs.** Full control, but every partner re-solves the same hard problems (OTPs, PIN setting, statements, failed payments) and each solves them a little differently. Axis ends up with ten versions of "block card", none of which it designed.

> Adding co-brand cards with its merchants was not scalable for the bank at all.

## How It Took Shape

_Finally getting to work_

A lot of big and small decisions shaped what the SDK turned out.

### 01 · Segregated Modules so brands take only what they neeed

The obvious build was a mini card app squeezed inside the partner's app. I pushed for modules instead, each one shippable on its own.

The reason was sitting right there in the first partner. Scapia already runs its own rewards and bookings, so a full card app would have duplicated them or, worse, fought them. Partners don't arrive empty-handed, and the SDK shouldn't arrive all-or-nothing.

| Module                    | What the cardholder can do                                                                    |
| ------------------------- | --------------------------------------------------------------------------------------------- |
| **Card home**             | See the card, limit used and available, and the next due date                                 |
| **Controls**              | Lock or unlock the card, turn online, international and contactless use on or off, set limits |
| **Spends and statements** | Browse transactions, download statements                                                      |
| **Pay bill**              | Pay the total, the minimum or a custom amount                                                 |
| **Card security**         | View card details, set or reset the PIN, block and replace                                    |
| **Rewards**               | Unlock and Display all the card benefits                                                      |

### 02 · Brand on the outside, bank on the inside

White-label sounds like "let the partner change everything". That would have been very wrong. After discussions with the banks and the merchants, we agreed on what the merchants could customise and what they absolutely could not.

**The partner could customise:**

1. Brand colours
2. Typeface
3. Corner radius
4. Card art and illustrations
5. Icon set

**While the following stayed same for all merchants:**

1. Authentication Steps(OTP, PIN)
2. Disclosures and consent copy
3. Error and failure messages
4. all the the other security compliance related flows

For merchants whose brand colours don't play nice with white text, for example light yellow brand colour. So the customisation was done such that, theme takes one brand colour and derives the rest, checking contrast as it goes.

### 03 · Rules, not just screens

With an SDK, the first person to use your work isn't the cardholder. It's a developer at the partner. So the handoff wasn't just a Figma link: it was the theme spec, every screen in every state, and a map from each screen to the wrapper call behind it.

That map did double duty. A partner on the backend wrapper could rebuild our screens from it and still land in the same place.

### 04 · Iterations

Several UI Directions were explored and presented to the stakeholders.

[ITERATIONS: The Home Screen | horizontal | overflow]

[ITERATION: accepted | Final.png]
[ITERATION: rejected | Iteration 1.png]
[ITERATION: rejected | Iteration 2.png]
[ITERATION: rejected | Iteration 3.png]
[ITERATION: rejected | Iteration 4.png]
[ITERATION: rejected | Iteration 5.png]
[ITERATION: rejected | Iteration 6.png]
[ITERATION: rejected | Iteration 7.png]
[ITERATION: rejected | Iteration 8.png]
[ITERATION: rejected | Iteration 9.png]
[ITERATION: rejected | Iteration 10.png]

[/ITERATIONS]

## Final Product

_What shipped_

<!-- CHECK: what shipped first, when, and in which partner app. -->

The SDK will soon go live, starting with Scapia. A cardholder opens the Scapia app and finds their Scapia-Axis Bank card, with all the required credit details and card controls, living cohesively in Scapia's mobile app, without it looking out of place.

[VIDEO: 01-scapia-in-app | Edge-[0, 0]]

## Thoughts

_Some Key Moments_

**The rules were what I really shipped.** A frontend SDK living inside several merchant apps forced a tradeoff between flexibility and scalability. Scalability was obviously prioritised. Merchants could change the look, but never the flow and the compliance steps. Getting there took a lot of back-and-forth with the bank and the merchants, but we are shipping it in phases, so it works for the bank, the merchants and their cardholders.
