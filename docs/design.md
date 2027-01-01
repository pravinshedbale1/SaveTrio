# Savetrio design

23 December 2026 · Version 1.0 · Pravin Shedbale

Savetrio compares prices on a phone. A buyer can search saved summaries of their circle, then ask a particular owner for help. The [requirements](requirements.md) describe the product. The [decision record](decisions.md) explains the choices below.

**What can be promised.** Searching 20 saved summaries is practical. An offline friend cannot pass on a change. A buyer may still see an old match after the owner withdraws it. A result is a lead, never permission to order. Show its age and check the live route again for Ask and Yes. This falls short of immediate removal from every copy in R15.

**What needs proof.** The private route below is a design to test with fictional accounts. Firestore rules can allow or deny an operation. They cannot forward messages, edit another document by themselves, hide fields in a readable document or clean up every copy. If a route fails the privacy, access or cost checks, keep that route in the fictional demo and offer real requests only for verified routes. Start with direct friends. Three levels remain a version 1 goal. No access test or performance measurement has run yet.

## 1. Firestore collections and examples

Firebase Authentication owns sign-in, email and password handling. Firestore holds the app records. A collection is a group of records. Each path below names one document. Braces mark values that change. A UID is an account ID. A connection is visible only to its direct members. Hidden route records are for rule checks, never public directories. Examples use shortened codes, fictional names and Indian time. P1 means phase 1.

### Private accounts and shopping

| Path | Phase and requirements | Fields and small example |
| --- | --- | --- |
| `users/{uid}` | P1 R1–R2, R8–R9 | displayName = Mira, state = active, cleanupStep = empty, createdAt = 23 Dec 09:00. State can move to deleting. |
| `users/{uid}/cards/{code}` | P1 R3, P2 R13 | catalogId = C1, bank = HDFC, name = Millennia, type = credit, maxLevel = 0, paused = false, version = 1. The random document code is C7. |
| `users/{uid}/discounts/{code}` | P1 R4, P2 R17 | kind = company, brand = Example Store, percent = 10, amount = empty, cap = ₹2,000, endsAt = 31 Dec 23:59, audience = Family, stillEmployed = true, together = Yes, version = 2. Code D4. |
| `retiredAccounts/{uid}` | P1 R8 | retired = true. Minimal permanent account ID marker, readable only by the former owner with an authenticated session. Prevents profile recreation after deletion. |
| `users/{uid}/purchases/{purchase}` | P1 R5–R7 | product = Phone, stores = [Example Store, ₹70,000, delivery ₹100, offers below], updatedAt = 23 Dec 10:00. Store and offer lists live inside this private record. |
| `users/{uid}/outbox/{request}` | P3 R18–R21 | code = C7, route = T3, purchase = P9, sentAt = 10:00, deadline = tomorrow 10:00. Keeps a private link to request Q8 for the buyer. |
| `users/{uid}/alerts/{alert}` | P3 R21 | event = agreement updated, request = Q8, revision = 2, seenAt = empty. The user's app builds this from events it can read. |

A store offer records its bank, card type and variant where relevant, instant discount or cashback, fixed amount or percentage, minimum spend, cap, end time, terms and Yes/No/Not sure for combining. For example, HDFC credit, any variant, instant ₹4,000, minimum ₹60,000, cap ₹4,000, ends 25 Dec at noon, phones only, Yes. Store money as whole paise and display rupees. Never collect card numbers, expiry dates, CVVs, PINs or OTPs. An offer end date belongs to the offer.

**Calculation.** Compare each store with no offer, each allowed single offer and eligible pairs. Use at most one company or family discount and one card offer. Both must say Yes to combining. Allow the buyer alone, the buyer and one helper, or one helper providing both. Apply the stated order and caps. If the order changes the price and the terms are unclear, show single offers until clarified. Add delivery once. ₹70,000 + ₹100 − ₹4,000 gives ₹66,100 to pay now. ₹1,000 cashback agreed for the buyer gives an estimated cost of ₹65,100. Keep unallocated helper cashback out of that calculation. Sort by estimated cost and show every step. Normal code does the maths.

### Circle and routing

| Path | Phase and requirements | Fields and small example |
| --- | --- | --- |
| `invites/{token}` | P2 R10 | An open link stores the inviter, display name, photo URL and server creation time. It expires after 48 hours. Acceptance or refusal replaces the whole document with its final state so the code stays spent and carries no identity. |
| `pairs/{pair}` | P2 R10–R14 | members = [U1,U2], state = connected, marks = [Friend,Family], blockedBy = [false,false], generation = 3. Each position belongs to that member. Use one canonical ordered pair key, with unambiguous separators for supported IDs. A block overrides connection status. |
| `settings/{uid}` | P2 R14 | passThrough = false, changedAt = 09:00, outgoingDigests = [U2 → value A]. One switch for all routes through that person. Only a switch change resets changedAt. |
| `users/{buyer}/ready/{friend}` | P2 R15–R17 | friendName = Rahul, updatedAt = 10:00, cards = [SBI credit L1, HDFC credit L2, Axis credit L3], discounts = [D4, Family, ₹2,000 cap, direct only]. See entry fields below. |
| `sources/{code}` | P2 R13–R17, P3 R18 | owner = U4, kind = card, type = HDFC credit, variant = Millennia, maxLevel = 3, active = true, version = 2, changedAt = 09:30. For D4 use kind = discount, maxLevel = 1, audience, terms and end time. This private record controls live use. |
| `routes/{ticket}` | P2 R15–R16 | sender = U2, recipient = U1, parent = T2, root = T1, code = C7, sourceVersion = 2, pairGeneration = 3, level = 3, issuedAt = 10:00. Only adjacent people appear in one record. A first ticket has no parent and names itself as root. |

**Inside a ready record.** A card entry has bank, type, variant, random card code, level, random route ticket, random root ticket, source version, maximum level and last confirmed time. For example, HDFC credit, Millennia, C7, 2, T2, T1, 2, 3, 09:30. Levels 2 and 3 contain no name, photo, email, UID, account path or full chain. Rahul's name belongs to the direct record header. Use random, unguessable 128-bit or longer codes independent of names and UIDs. A code is a stable label and can link sightings of the same card. It is never a password.

Keep the user-owned card or discount and its live source consistent in one atomic save, with rules checking both resulting records. The source reserves its code permanently. On withdrawal disable it and increase its version. After account deletion retain only an unusable code marker without an owner. A deleted and re-added card gets a fresh code. Each route ticket is issued to one recipient. Only the sender keeps its outgoing ticket details. A recipient gets the opaque ticket in the summary. Rules can follow the hidden parents. The owner can look up their own first ticket to identify the friend on their side.

### Requests and orders

| Path | Phase and requirements | Fields and small example |
| --- | --- | --- |
| `bindings/{request}` | P3 R18–R20 | buyer = U1, code = C7, ticket = T3, createdAt = 10:00. Q8 is random. Rules use this private buyer record to check a reply. |
| `inboxes/{code}/asks/{request}` | P3 R18–R20 | ticket = T3, root = T1, level = 3, product = Phone, store = Example Store, price = ₹70,000, offer = ₹4,000 off, offerEnd = 25 Dec 12:00, createdAt = 23 Dec 10:00, state = pending, acceptedAt = empty, confidence = May work. No participant names or UIDs. |
| `sources/{code}/responses/{request}` | P3 R19 | decision = Not now, decidedAt = 10:15. Only the owner can read this private answer. |
| `checks/{request}` | P3 R18–R20 | step = sent, ticket = T3, code = C7, checkedAt = 10:00, root = T1. Rules alone read this proof. It must change together with the ask. |
| `reveals/{request}/names/{role}` | P3 R20 | role = owner, displayName = Neha. One document per role, buyer or owner, published by that participant after Yes. |
| `agreements/{request}` | P3 R22–R23, R25 | revision = 2, product = Phone, store = Example Store, price = ₹70,000, amountDue = ₹66,000, benefits = [C7], cashbackTo = owner, cancellation = cancel before dispatch, returns = buyer arranges pickup, refund = owner returns refund after receipt, buyerOK = 2, ownerOK = empty, bankChecks = [true,false], riskSeen = true. |
| `orders/{request}` | P3 R24 | revision = 2, state = Ordered, changedByRole = owner, changedAt = 12:00, receiptConfirmed = true, finishVotes = [false,false]. |

The inbox path uses the card code or a direct discount code. The request ID is independent of the buyer. The owner queries only their own code's inbox. Buyers open individual requests through their own outbox. Use structured offer fields and short product labels. Warn against typing identifying information. A buyer could deliberately put their name into a product label. Rules cannot understand arbitrary text.

## 2. Who can read and write

“Self” means the signed-in account that owns the path. “Both” means this request's verified buyer and owner. A dash denies that operation. Delete refers to physical deletion. Closing or withdrawing an item is usually a change. The public demo has no Firestore access.

| Record | Read | Create | Change | Delete |
| --- | --- | --- | --- | --- |
| User | Self | Self | Self, allowed fields | Self after cleanup |
| Card | Self | Self | Self | Self with source disabled |
| Discount | Self | Self | Self | Self with source disabled |
| Purchase | Self | Self | Self | Self |
| Outbox | Self | Buyer | — | Self |
| Alert | Self | Self | Self, read time | Self |
| Invite | Inviter or signed-in holder of exact open link | Inviter | Inviter revokes or recipient accepts once | Inviter after closure |
| Pair | Direct members only | Accepting member with invite | Each controls own mark or block, either may disconnect | Members during cleanup if no block must persist |
| Settings | Self | Self | Self | Self during cleanup |
| Ready | Recipient only | Named direct friend | Same friend | Friend on withdrawal or recipient on cleanup |
| Source | Owner only | Owner with matching private benefit | Owner, including retirement | — |
| Route | Issuing sender only | Authorized sender | — | Sender on withdrawal |
| Binding | Buyer only | Buyer | — | Buyer after closure or deletion |
| Ask | Owner by code, buyer by exact request | Bound buyer | Owner accepts or confirms saving | Participants on cleanup after closure |
| Response | Owner only | Owner once | — | Owner after expiry or cleanup |
| Check | — | Buyer with ask | Owner with Yes | Participants on closed case cleanup |
| Name | Both after Yes | That role after Yes | — | Author on cleanup |
| Agreement | Both after Yes | Either after Yes | Both under revision rules | Participants on closed case cleanup |
| Order | Both | Either with approved terms | Role allowed by section 5 | Participants on closed case cleanup |

## 3. Security rules in simple words

1. Deny by default. Require Firebase sign-in for live data. Check exact paths, allowed fields, types, size bounds, allowed values and changed fields. A client cannot grant itself the other role. Never give a whole collection to a user and rely on filtering in the browser. [Field rules](https://firebase.google.com/docs/firestore/security/rules-fields) · [Query rules](https://firebase.google.com/docs/firestore/security/rules-query)
2. Accept an invite and create the pair together. Check the inviter, recipient, single use, time and existing blocks. A disconnected pair needs a fresh invitation and generation. Only the blocker can lift their block. Keep each member's block separately if both block. Use the holder's mark for Family or Friends. Only me and Not sure stay private. A company benefit also needs current employment and a valid date.
3. Only Rahul's signed-in account can publish to Mira's ready record for Rahul. Check their pair and the record shape. Firestore cannot prove the official app made a write or loop over an arbitrary list to prove every entry. Treat these summaries as untrusted suggestions. A malicious friend can invent labels. Enforce the real source, recipient and allowed route independently for each ticket and request.
4. For a first ticket, the sender owns the live source. For each later ticket the sender must be the previous recipient, the level must increase by one, and the same root, code and source version must continue. Verify each current pair, generation, switch, source limit and endpoint block. Reject repeated people and any fourth hop. A copied ticket cannot authorize a different recipient. Use fixed checks for each of the three lengths.
5. The buyer first reserves a fresh binding containing their own UID with the code and ticket. Then create the ask, check and private outbox together, checking the binding and live path. A binding alone cannot send a message. Use the same request ID on retry and check for an existing request before repeating the save. An abandoned binding is private and can be cleaned up. For later records keyed by request ID, resolve the code using the binding and verify the corresponding accepted ask. Only the source owner may accept, once, with a valid route and no private decline.
6. Keep names in separate records. After acceptance each party posts their own name when online. The owner can post theirs upon accepting, and the buyer's app posts theirs when it sees Yes. Until then show “Waiting for name”. Neither side gets access to private profiles. Removing access prevents future reads allowed by that link. It cannot erase a copy already downloaded.
7. Agreement changes clear both votes. Each person can approve only their own role for the current revision. Reject order changes against an old revision. A real payment, store checkout, truth of employment or genuine bank offer cannot be verified by Firestore. Show the bank warning and both parties' checks before ordering. Show the trust and refund warning before sending money to an indirect helper. [SBI Cardholder Agreement](https://www.sbicard.com/en/cardholder-agreement.page)

### Check the rules budget before enabling live routes

A single operation has a limit of 10 rule document lookups. A batch or transaction has 20 total and the per-operation limit still applies. Reuse fetched values within the check. The table counts distinct dependent records for one card, assuming the pair record holds both block choices. At level 1 the endpoint pair is already the direct edge. The request being changed is available to its own rule. [Firebase rule limits](https://firebase.google.com/docs/firestore/security/rules-conditions)

| Check | Level 1 | Level 2 | Level 3 |
| --- | ---: | ---: | ---: |
| Live route including tickets, pairs, switches, source and extra endpoint pair if indirect | 3 | 7 | 10 |
| Ask with buyer binding | 4 | 8 | 11 |
| Yes with buyer binding and private decline check | 5 | 9 | 12 |

**The straightforward three-level design exceeds the limit.** Test the following split in a single atomic batch. Both documents succeed or both fail. Each rule checks that its partner moves from absent to sent or from pending to accepted in this very batch, using the partner's before and after state. Check the identical request ID, code, ticket and transition. No reusable authorization is issued. Deny a proof written alone, an unrelated proof or an old proof. [Atomic validation with getAfter](https://firebase.google.com/docs/firestore/security/rules-conditions)

| Operation at level 3 | Dependent lookups, counted without relying on caching | Count |
| --- | --- | ---: |
| Check document, both transitions | Ask before and after, three tickets, three adjacent pairs, two live intermediary settings | 10 |
| Ask document, send | Check before and after, first and last tickets, source, binding, endpoint pair | 7 |
| Ask document, accept | Same seven plus owner's private response | 8 |
| Outbox creation, send only | Corresponding ask after and binding | 2 |

The check side verifies the chain, distinct people, root, edge generations, switches and increasing levels. The ask side verifies the two endpoints against the binding and source, current version, level, card details, permission, block, actor and time. The paired writes agree on the same final ticket. The check record also stores the root so its rule can compare the first ticket to the ask. Check the root against the first ticket. Count a missing document as a lookup. The example totals 19 for send and 18 for Yes. Publish names separately. Keep all deadline and role checks on the actual ask. Never split these checks into independent commits.

This is a budget for the proposed rules, not a passing test. Validate missing-document checks, request-size limits and every extra dependency in the emulator. If a required check exceeds either limit, restrict that path to the demo until it fits. A two-level request needs one fewer edge, ticket and switch on the check side. Direct requests need no intermediary check.

A second benefit, account-state check, receipt of a private refusal or an outbox consistency check may cost further reads. Count them separately for every allowed operation and deny combinations that cannot be validated. A two-benefit agreement must check the two owners, audience, current eligibility, compatibility and applicable ordering rules. Where the buyer and helper must check external terms, require their confirmation. The database cannot certify them.

**Deletion.** Reauthenticate first, mark the account deleting, disable sources, disconnect pairs and withdraw outgoing summaries. Clear personal records, alerts, bindings and name documents, and close affected pending requests by invalidating their source or binding. Clean up shared records while participant rights still exist. Delete the sign-in account last. Track progress privately and allow retries. In the phase 1 implementation, retire the account ID and remove the profile atomically after clearing cards and discounts. A minimal owner-only retirement marker prevents old signed-in sessions from recreating the profile and supports retry if Auth deletion is interrupted. Extend cleanup as later collections are introduced. Deleting a parent leaves its subcollections. Outgoing ticket and summary cleanup needs a list of destinations. Keep these in the sender’s own settings until cleanup succeeds. A browser closing mid-task can leave work unfinished. Other people's copies and offline caches cannot be remotely erased. [Firestore deletion](https://firebase.google.com/docs/firestore/manage-data/delete-data)

## 4. How one card travels

Read the picture from the card owner towards the buyer. The request travels directly back to the owner's inbox.

```mermaid
flowchart LR
  N["Neha owns C7"] -->|"Level 1 · T1"| A["Amit"]
  A -->|"Level 2 · T2"| R["Rahul"]
  R -->|"Level 3 · T3"| M["Mira searches"]
  M -. "Ask using C7 and T3" .-> N
```

1. Neha chooses Level 3 after seeing “Your name is not shown, but people may guess it is you.” Her app publishes her own card to Amit. A pause sets the source inactive.
2. When Amit opens the app, it reads his summaries. If he allows reach-through, it sends a level 2 entry to Rahul. It skips Neha. Rahul does the same for Mira at level 3. No one forwards level 3 again. Switching off stops passing other people's cards. It leaves personal sharing choices intact.
3. Each sender keeps their nearest three **distinct card codes per bank, card type and variant per outgoing summary**. Remove the sender's own returning codes, entries from the destination, and invalid or over-limit entries first. Sort by level then code to break ties. A shared source must carry its maximum level so honest apps can stop early. Rules enforce it on ticket creation. Keep direct discounts separate.
4. Mira reads her own summaries. Her Rahul record might contain SBI credit at level 1, HDFC credit at level 2 and Axis credit at level 3. In the picture C7 is a separate level 3 example. Across all results keep the closest permitted route per code, skip Mira's own codes and use a stable ticket tie-break. A fourth entry omitted upstream can be missed until the summary is rebuilt.
5. Compare the new summary to the previous outgoing contents held locally. Reuse unchanged tickets. Ignore refresh time when deciding whether anything changed. On a new device rebuild from current inputs and sender-owned routes. Use the last comparison values in private settings to skip unchanged writes after a restart. Save these values once per sender after a successful group of changes. A crash before this save can cause a repeated write. Recheck versions on retry. Publish a valid ticket before advertising it. Remove a retired entry even if no replacement is ready.
6. **Only an open, connected app can forward a change.** Update on opening, reconnecting or receiving a relevant change while active. A removal, pause, lower level, disabled switch, changed mark, removal of a friend or block invalidates affected routes. The source or current permission stops new authorized actions immediately after the controlling write succeeds. Other apps remove stale entries as they reconnect. A ticket that points to a missing parent fails closed.

Show “Updated today” or “Updated 3 days ago” beside each result using the oldest relevant confirmation along the route. Forwarding an old entry today cannot make it look fresh. Display “Update time unknown” when missing. A timestamp shows when the information was supplied. It cannot prove the offer is still valid.

## 5. Requests, agreements and orders

Mira sees “Someone in Rahul's circle has an HDFC credit card (Level 3).” Neha sees “Someone from Amit's circle wants to buy a phone. Your HDFC card could save them ₹4,000.” The root ticket tells Neha which direct friend to name. Neither intermediary reads the inbox or performs an action. With a direct match, show “Rahul has an HDFC credit card (Level 1).”

| Request state | Who acts | Allowed next step and visible result |
| --- | --- | --- |
| Prepared privately | Buyer reserves binding | Send once or abandon. No message yet. |
| Pending | Buyer sends, owner receives | Yes, private refusal, withdrawal or expiry. Buyer sees Waiting. |
| Not now | Owner records a private response | Closed for owner. Buyer still sees Waiting until the deadline, then “No help found”. |
| Don't ask me for this card | Owner records a private response | Same timing. Suppress further requests for this card as described below. |
| Withdrawn | Source, block or path becomes invalid | Deny Yes while invalid. Retire invalid tickets on refresh. Show no reason to buyer. End with “No help found” at the deadline. |
| Expired | Clock, no person | Terminal. Only “No help found” for an unaccepted request. |
| Accepted | Owner says Yes while eligible | Both can publish and see names. Open agreement. No return to pending. |

Private refusals must leave the shared ask untouched. The owner checks the pending ask and writes a single immutable refusal. Yes checks that refusal is absent. Concurrent attempts must produce a single outcome. Never send a decline notification early. A later attempt to share the card after withdrawal needs fresh permissions. If a switch is turned back on before cleanup, require a new route by checking that the ticket was issued after the switch's last change.

**Limits of anonymous refusal.** A random card code identifies a card, not a buyer. An owner cannot write a reliable per-buyer ban by UID without learning who asked. For a private stop choice, the owner's app can silence the card entirely by pausing it after the deadline when next online. Explain the wider effect and let the owner choose it. An immediate pause can signal refusal. Without a proven private per-buyer block, offer Not now and a separately labelled pause instead of promising R19's targeted ban. A direct friend can be blocked under R12. A buyer may still infer a decline from outside events.

**Agreement.** Either person drafts terms after Yes. Show price, amount to send, cashback recipient, cancellation, returns and refund instructions. Each confirms the same revision. Any edit including price or product clears both votes. Freeze terms once an order is placed. If terms change after money was sent, preserve the payment record, stop ordering and agree again on the amount and any adjustment. The card owner checks the store and orders personally. A discount-only helper confirms eligibility while the buyer orders with their own card. “May work”, “Card owner checked” and “Seen at checkout” record explicit checks, independent of Yes.

| Order state | Who records it | What can come next |
| --- | --- | --- |
| Agreed, no order yet | Both approve the current revision | Buyer records Money sent outside the app, or the person ordering records Ordered when no transfer is due. Either can cancel. |
| Money sent | Buyer after warnings | Helper confirms receipt independently before Ordered. Either can record cancellation and follow refund terms. |
| Ordered | Person placing the order | Buyer records Delivered, or the person ordering confirms a store cancellation. |
| Delivered | Buyer | Both confirm Finished, or the participants record a return under Refund. |
| Cancelled | Either before ordering, purchaser after store confirmation | Terminal if nothing is owed. Otherwise proceed to Refund. |
| Refund | Person returning money records the refund, buyer confirms receipt | Remain here while unresolved. Both confirm Finished after settlement. |
| Finished | Both confirm the same outcome | Terminal. |

Store confirmations only. Savetrio never transfers or holds money, charges commission or supplies a card to another person.

## 6. The 24-hour limit

Set creation time to Firestore's server timestamp and require it to equal the rules' request time. Freeze creation time, code, product, offer and end time. The deadline is the earlier of creation plus 24 hours and the known offer end. For two offers use the earlier end. With no known end, use 24 hours. Reject a request for an already ended offer.

For example, a request sent at 10:00 on 23 December normally closes at 10:00 on 24 December. An offer ending at 18:00 on 23 December moves the deadline to 18:00 that day. Yes at 17:59 is possible. Yes at 18:00 is rejected.

On Yes, rules compare **request.time** with both limits using strict “earlier than”. Phone time cannot extend a request. A queued offline tap arriving late fails. Confirm success only after the online write succeeds. The interface counts down locally and rechecks on reconnect. No scheduled job changes the document. When the deadline passes, an unaccepted ask is treated as expired on the next view. An accepted ask stays accepted. Manually entered store deadlines still need human verification. [Firestore request time](https://firebase.google.com/docs/reference/rules/rules.firestore.Request)

## 7. Reads, writes and the free plan

Spark's daily free allowances for one eligible Firestore database are 50,000 document reads, 20,000 writes and 20,000 deletes. All users share them. A document must fit within 1 MiB. Keep summaries bounded and exclude large unqueried lists from indexing. If a summary will overflow, show incomplete coverage and stop adding entries before the size limit. Never claim an exhaustive search. [Quotas](https://firebase.google.com/docs/firestore/quotas) · [Read charges](https://firebase.google.com/docs/firestore/pricing)

**Example assumptions.** Everyone has 20 direct connections, all pass-through permissions allow the card, there is room among the nearest three, the card is shared to level 3 and no paths overlap. Skip the incoming friend. The origin reaches 20 people, then 20 × 19 = 380, then 380 × 19 = 7,220. Total 8,000. Each changed edge needs one summary rewrite and one ticket on addition. There are 400 forwarding people. The table counts one completed spread, possibly across many days.

| Action | App document reads | Writes | Deletes |
| --- | ---: | ---: | ---: |
| Search with 20 friends, own cards already loaded | 20 | 0 | 0 |
| Add one card and share to level 3 | 400 changed summaries | 2 private card and source writes + 8,000 summaries + 8,000 tickets = 16,002 | 0 |
| Remove it, no replacement | 400 changed summaries | 1 disabled source + 8,000 summaries = 8,001 | 1 card + 8,000 tickets = 8,001 |

The 400 reads assume warm apps receive just their changed input and the final recipients have yet to open results. If each forwarder reloads 20 summaries, use 8,000 reads instead. If all 7,220 final recipients listen, add their updates too. The sender already knows its own cards, friends and previous outputs in this example. Cold starts, retries, unchanged-output checks, private data and incoming changes cost more. An owner adding a private card produces no circle writes.

**Rule reads matter.** The search can check the recipient directly from the path at no extra lookup cost. An example uncached ticket check reads the source, prior tickets, live pairs, intermediary switches and an extra endpoint block record for indirect routes. That is 2, 6 and 9 reads by level. Each summary write also checks one pair. The estimates assume one rule evaluation per write.

- Addition uses 20 × 2 + 380 × 6 + 7,220 × 9 = 67,300 ticket checks, plus 8,000 pair reads and 400 incoming reads, or **75,700 reads** before the owner's private save checks.
- Removal uses about **8,400 reads** with a pair check per summary, a sender check on each ticket's own stored fields and 400 incoming reads. Extra cleanup checks, replacement tickets and private source checks add to this figure.
- The table excludes comparison values. Saving these once per sender adds 401 writes per spread. A full add and removal on the same day use **24,805 writes** including those saves before any replacements. One complete uncached spread can already exceed the daily read allowance.

An add including comparison values costs 16,403 writes. A removal costs 8,402 writes and 8,001 deletes. These are workload estimates. Firestore can reuse dependent reads in a request. Denied writes can also cost reads. Never count caching as a safety guarantee. Compare only meaningful changes, combine updates to the same summary, stop on quota errors and resume from current inputs on a later visit. Check usage in the Firebase console. A browser cannot enforce a global quota across users. Use small real test circles and the local fictional demo for scale. The app cannot promise a same-day full spread on Spark.

## 8. Phases and ownership

| Phase | Requirements | Collections introduced | Screens introduced |
| --- | --- | --- | --- |
| 1 · Works alone | R1–R9 | users, cards, discounts, purchases | Sign-in, registration, home, cards, discounts, purchase, results, account |
| 2 · Circle | R10–R17 | invites, pairs, settings, ready, sources, routes | Circle, invitation, connection, card visibility, circle settings, helper results |
| 3 · Ask and agree | R18–R25 | outbox, alerts, bindings, asks, checks, responses, names, agreements, orders | Ask, inbox, sent requests, details, alerts, agreement, safety, tracking |
| 4 · Judges | R26–R31 | Fictional data in memory | Demo start and role controls, reused screens |
| 5 · Optional | R32 | Reuse purchases | Offer text review inside purchase |

Phase 1 stores the visibility and pause settings as private preferences. When phase 2 starts, keep earlier cards private until their sources are created and the owner confirms sharing. Create their sources when first shared. Never publish older discounts without a confirmed audience. Phase 4 covers tests and review, README and screenshots, the eight Codex stages with actual models and reasoning levels, the live site and a weekly availability and demo check. Capture evidence as each stage happens. Start the optional reader only after phases 1–4 work.

## 9. Phone screens

Every route goes after the deployed project path. For example, `https://my-username.github.io/savetrio/#/invite/code`. Match the real repository path and case when publishing. A refresh loads the same static entry page. Keep names, prices, card codes and agreement details out of URLs. Use a random invitation token or opaque request reference where required.

| Phase | Screen and hash route | What the person sees or does |
| --- | --- | --- |
| 1 | Sign in · `#/login` | Google popup, email/password form, registration, demo and popup-blocked guidance |
| 1 | Register · `#/register` | Name, email, password and clear form errors |
| 1 | Home · `#/` | New purchase, saved comparisons, cards, discounts and later circle updates |
| 1 | Cards · `#/cards` | Add, edit or delete bank, card name and type. Later show pause and visibility. |
| 1 | Discounts · `#/discounts` | Brand, amount, cap, validity, employment, audience and combination choice |
| 1 | Purchase · `#/purchase` | Product, stores, delivery and offer conditions, with validation |
| 1 | Results · `#/results` | Cheapest first, pay now, cashback later, calculation, confidence and edit action |
| 1 | Account · `#/account` | Sign out, confirm deletion, cleanup progress and retry |
| 2 | Circle · `#/circle` | Direct people, invite link, empty-circle guidance and personal savings |
| 2 | Invitation · `#/invite/{token}` | Sign in if needed, inviter, accept or decline, expired or used link |
| 2 | Connection · `#/circle/person` | Friend or Family, remove and block |
| 2 | Card visibility · `#/cards/visibility` | Nobody through level 3, guessing warning, pause and resume |
| 2 | Circle settings · `#/circle/settings` | “My friends can reach my circle through me” and what turning it off does |
| 2 | Helper results · `#/results` | Direct names or circle labels, level, age, eligible direct discounts and incomplete results |
| 3 | Ask · `#/ask` | Selected offer, saving, deadline, bank terms and confirmation |
| 3 | Inbox · `#/inbox` | Incoming requests grouped by own offer, time remaining and direct friend on the route |
| 3 | Sent · `#/sent` | Waiting, accepted or no help found, without refusal reasons |
| 3 | Request · `#/request/{id}` | Allowed replies, check offer, time remaining and names after Yes |
| 3 | Alerts · `#/alerts` | Unread updates, mark read and open relevant screen |
| 3 | Agreement · `#/agreement/{id}` | Terms, combined discounts, cashback, revision and both approvals |
| 3 | Safety · `#/safety` | Applicable issuer rules, indirect payment risks and acknowledgements before proceeding |
| 3 | Tracking · `#/order/{id}` | Progress, allowed next steps, cancellation, refund and completion |
| 4 | Demo · `#/demo` | Fictional story, level and role selection, restart and exit |
| 5 | Offer review · `#/purchase/offer` | Paste text, confirm suggested fields or return to manual entry |

On missing selection after refresh, show the relevant list or a clear way back. Test 360 px and 390 px screens. Keep unsent input on network failure where safe. Show pending updates and retry. Clear sensitive in-memory state when signing out or switching accounts.

## 10. Demo, data access and deployment

Keep all future database and sign-in code under `src/data/`. Screens ask for actions such as load cards, compare purchase, find help, send request, answer, agree and update progress. The Firebase implementation handles live paths, permissions and retries. The in-memory implementation uses fictional people and a controllable clock. Both return the same screen information and use the same price calculator.

Start the demo before starting Firebase. Keep demo mode while changing screens, reset to fictional data on restart and discard it on exit. Simulate all levels, an offline intermediary, early expiry, private refusal, revised terms and refund. A judge switches roles explicitly. Check in the browser that the demo sends zero Firebase requests. A role switch in the demo grants no live rights.

Publish Vite's static output to GitHub Pages with the correct project base. Add the Pages hostname to Firebase Authentication's authorized domains, enable Google and email/password, and open Google sign-in from a user tap in a popup. Use the normal form for email login. Keep secrets and administrator credentials out of the browser and repository. Test and publish Firestore rules separately to Firebase before enabling a feature. GitHub Pages deploys only static files. Run the weekly check against the published page and fictional story. [GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages) · [Google sign-in](https://firebase.google.com/docs/auth/web/google-signin)

## 11. Privacy threats and checks

Use separate fictional accounts in the Firebase Emulator Suite. Test the database directly as well as through the screens. A rejected write must leave the previous state intact.

| What someone might try | Protection and expected result |
| --- | --- |
| Change an account ID or list profiles, sources, tickets or requests | Deny unrelated reads and broad queries. Only the owner can list their code's inbox. |
| Inspect the network, local storage or an alert for a hidden UID | Inspect every readable field and path. No indirect UID, photo, email, name or profile link before Yes. Avoid persistent shared-device caches. |
| Sign in as Rahul and add a fake match | Only Rahul can write his assigned summary. A fake label may appear. An invented ticket, changed bank or extended level must fail live checks. |
| Copy a code or ticket into a different account | The recipient, buyer binding, source and ticket chain must match. Reject a stolen or replayed request. |
| Guess identities using denial messages or repeated code sightings | Use uniform messages, unguessable codes and no public lookups. Test whether direct reads or carefully chosen writes expose identity through success or failure. If they do, disable that route. Stable codes and small groups still allow guesses. |
| Ask after removal, a block, pause, switch change or expiry | Check live pairs, generations, source version, switch time and deadline. Try old tickets after reconnecting. Reject outdated grants. |
| Create a fourth hop, repeat a person or send a card back to its owner | Reject invalid routes on ticket issuance and use. Deduplicate by code before ranking. |
| Read or approve a request as a middle friend | Deny access to the ask, binding, private response, names, terms and order. |
| Discover a private refusal by watching the ask | A refusal writes only the owner's private response. Compare buyer views for silence and refusal before and after expiry. |
| Submit only one part of an atomic check, change the clock or race Yes against No | Require the paired transition, server time and one valid outcome. Test exactly at expiry and from two devices. |
| Change another person's approval or keep an old agreement | Reject another role's vote, reset votes after edits and require a matching revision for ordering. |
| Flood requests, resend invitations or use a deleted account | Single-use links and retry-safe IDs limit accidents. Test duplicate requests with fresh IDs. Client controls cannot guarantee rate limits or one request per purchase against a malicious client. Restrict live access if abuse cannot be controlled. |
| Switch demo roles to see real data | Demo runs entirely in memory. Verify zero live reads and writes, including on reset and refresh. |

**Release checks.** Test permitted reads as carefully as denied reads. Exercise the three stories, including different direct friends on each side of level 3, no friends, two routes to one card, four cards of one type, missed updates, failed deletes, a changed price and the final refund. Measure rules access counts on the longest route and time 20-record lookups against the three-second goal in the requirements. Record actual results separately. The linked [decisions](decisions.md) list the alternatives and limits.

## Decision guide

The same choices appear in [decisions.md](decisions.md). The section number points to the detailed design.

| ID | Section | Decision | Option A | Option B | Choice | Why |
| --- | --- | --- | --- | --- | --- | --- |
| D01 | 1 | Hosting | Serve built files with hash links | Use ordinary paths with a server rewrite | A | Pages serves one static entry point. A refresh on #/invite/code still requests that page. |
| D02 | 10 | Login | Google redirect | Google popup and a separate email form | B | The popup starts from a user tap on the Pages domain. Show retry guidance if it is blocked. |
| D03 | 10 | Publishing rules | Ship only the website | Deploy tested rules to Firebase separately | B | Pages cannot install database rules. Publish access controls before exposing a new screen. |
| D04 | 1 | Private information | Keep all fields in one document | Split public hints, private identity and accepted names | B | A readable Firestore document exposes all its fields. The extra documents cost reads. |
| D05 | 4 | Finding helpers | Walk the network at search time | Read one prepared record per friend | B | Twenty friends give 20 summary reads. Forwarding and maintenance move work to other visits. |
| D06 | 4 | Forwarding | Have the buyer gather other accounts’ data | Have the named direct friend write their outgoing summary | B | The buyer searches their own records. An offline friend delays changes. |
| D07 | 4 | Freshness | Show dated summaries and validate on Ask and Yes | Validate every result before display | A | Preserves the 20-read search. R15’s immediate disappearance remains unmet. Old matches can be visible. |
| D08 | 4 | Card matching | Count every path | Use random card codes and keep three nearest distinct entries per type per summary | B | Avoids loops and duplicate results. A code links sightings and a fourth candidate can be missed. |
| D09 | 4 | Update costs | Rewrite summaries on every visit | Compare contents and save changed summaries only | B | Saves writes on quiet days. Comparing across devices needs private saved comparison values. |
| D10 | 3 | Direct delivery | Have each friend relay the request | Send to a code inbox with private tickets and a buyer binding | B | Intermediaries have no request access. The code alone gives no authority. The rule checks need proof. |
| D11 | 3 | Longest route | Validate everything in one rule | Split checks across two documents committed together | B | The first design needs 12 lookups for Yes. The proposed split stays within the count on paper. Deny live routes that fail tests. |
| D12 | 5 | Refusal | Update the shared ask immediately | Keep a private owner answer until expiry | B | The buyer sees the same waiting period for silence and refusal. A card-wide pause is a separate choice with wider effects. |
| D13 | 5 | Identity reveal | Put names in the pending request | Each person publishes a name after acceptance | B | A pending request stays anonymous. An offline participant delays the reveal. |
| D14 | 6 | Expiry | Trust the device clock | Use Firestore request time on every acceptance | B | A late offline tap fails. Display expiry on access without scheduled server work. |
| D15 | 5 | Agreement | Allow one editable approval | Use two votes tied to the same revision | B | A changed product or price needs both people’s approval again. Transfers remain external. |
| D16 | 1 | Price calculation | Count all advertised savings | Use ordinary code and verified combination choices | B | Only permitted pairs and buyer cashback affect the estimate. Optional AI can suggest form values. |
| D17 | 7 | Free limits | Assume the full network fits | Measure actual reads and limit live rollout to a tested workload | B | One full spread can exceed the shared free read allowance. Use fictional data for the large demonstration. |
| D18 | 10 | Demo | Create live test accounts for judges | Use an in-memory data source behind the same screens | B | Judges can switch roles, reset and finish without sign-in, billing or real requests. |
| D19 | 3 | Deletion | Delete the sign-in account first | Withdraw access and clean up before deleting login | B | Cleanup needs authenticated access. It must be resumable after a browser closes. |
| D20 | 8 | Weekly check | Rely on a visitor opening the app | Use a free scheduled GitHub Actions check for the public demo | B | It can check availability and run tests without live credentials or Firebase maintenance privileges. |

### Prepared search in the local emulator (R14–R17)

The signed-in app subscribes to its own ready collection and private wallet, shared labels, marks, discounts and settings. A ready document is addressed by the direct sender under the recipient. Connection acceptance sets up the header. Only the connected sender can update its summary. The app waits 150 ms to combine events, compares each outgoing summary and connection generation with its private sent values and batches up to five changed destinations. The wallet's random 16-byte record ID doubles as the card code. Visibility edits clear the shared label. Use **Share with my circle** again after editing.

**Document counts.** These are client operations for the [emulator tests](../tests/firestore.rules.test.ts). They exclude security-rule lookups, retries, reconnects, diagnostic queries and initial background synchronization.

| Operation | Reads | Writes |
| --- | ---: | ---: |
| First ready query with 20 friends | 20 documents in one query | 0 |
| Search or change the offer filter after synchronization | 0 | 0 |
| Explicitly share a saved eligible card in a warm four-person line | 1 transaction read and 7 changed documents delivered to active listeners | 7 |
| Repeat the same summary calculation | 0 additional queries | 0 |

The last card starts at the end of the line and reaches level 3 with both intermediaries online and forwarding. The transaction reads the private card and writes one shared label. Three senders each write one ready summary and one private comparison document. The emulator observed one shared label change, three summary changes and three comparison changes. The test observers count changes and add no work to the app. Saving the private card and changing its visibility precede sharing. A larger network costs one summary write per changed direction plus one comparison write per publishing app for each group of changes. These counts describe document activity, not production billing.

**Limits of the experiment.** An offline intermediary delays withdrawal. The displayed time comes from the direct publisher's clock and travels with the entry. The buyer searches saved information. A sender can still invent a plausible label. The emulator rules check a maximum of 12 cards and six direct discount labels per summary. The prototype withdraws an oversized list. A live design needs a way to handle larger summaries, current block and source checks and verified tickets. Keep live indirect publication and requests disabled.

The [200-person comparison](../tests/ready.test.ts) compares all codes and nearest levels before and after edits when no variant has more than three owners. For crowded variants it compares the nearest three per variant with the full traversal. A fourth card behind one friend can be absent, so an exhaustive list of all card codes cannot always match a three-entry summary. The graph test exercises the algorithm independently of the emulator document limits.

The summary includes a public catalog reference for each card. Rules check its labels against that record. Private comparison values are digests. A renamed catalog item can prevent an old label from passing the check. A block can still leave an indirect match through a mutual friend. The emulator uses online clients and fictional data for this reason. A direct discount label is a category only. A Family mark selects Family eligibility and excludes Friends discounts.
