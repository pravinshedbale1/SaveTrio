# Savetrio decisions

23 December 2026 · Version 1.0 · Proposed for the [technical design](design.md)

Each row compares two options. The choice applies to the design. Live features still need the checks described in the linked section.

| ID | Decision | Option A | Option B | Choice | Reason and cost |
| --- | --- | --- | --- | --- | --- |
| [D01](design.md#1-firestore-collections-and-examples) | Hosting | Serve built files with hash links | Use ordinary paths with a server rewrite | A | Pages serves one static entry point. A refresh on #/invite/code still requests that page. |
| [D02](design.md#10-demo-data-access-and-deployment) | Login | Google redirect | Google popup and a separate email form | B | The popup starts from a user tap on the Pages domain. Show retry guidance if it is blocked. |
| [D03](design.md#10-demo-data-access-and-deployment) | Publishing rules | Ship only the website | Deploy tested rules to Firebase separately | B | Pages cannot install database rules. Publish access controls before exposing a new screen. |
| [D04](design.md#1-firestore-collections-and-examples) | Private information | Keep all fields in one document | Split public hints, private identity and accepted names | B | A readable Firestore document exposes all its fields. The extra documents cost reads. |
| [D05](design.md#4-how-one-card-travels) | Finding helpers | Walk the network at search time | Read one prepared record per friend | B | Twenty friends give 20 summary reads. Forwarding and maintenance move work to other visits. |
| [D06](design.md#4-how-one-card-travels) | Forwarding | Have the buyer gather other accounts’ data | Have the named direct friend write their outgoing summary | B | The buyer searches their own records. An offline friend delays changes. |
| [D07](design.md#4-how-one-card-travels) | Freshness | Show dated summaries and validate on Ask and Yes | Validate every result before display | A | Preserves the 20-read search. R15’s immediate disappearance remains unmet. Old matches can be visible. |
| [D08](design.md#4-how-one-card-travels) | Card matching | Count every path | Use random card codes and keep three nearest distinct entries per type per summary | B | Avoids loops and duplicate results. A code links sightings and a fourth candidate can be missed. |
| [D09](design.md#4-how-one-card-travels) | Update costs | Rewrite summaries on every visit | Compare contents and save changed summaries only | B | Saves writes on quiet days. Comparing across devices needs private saved comparison values. |
| [D10](design.md#3-security-rules-in-simple-words) | Direct delivery | Have each friend relay the request | Send to a code inbox with private tickets and a buyer binding | B | Intermediaries have no request access. The code alone gives no authority. The rule checks need proof. |
| [D11](design.md#3-security-rules-in-simple-words) | Longest route | Validate everything in one rule | Split checks across two documents committed together | B | The first design needs 12 lookups for Yes. The proposed split stays within the count on paper. Deny live routes that fail tests. |
| [D12](design.md#5-requests-agreements-and-orders) | Refusal | Update the shared ask immediately | Keep a private owner answer until expiry | B | The buyer sees the same waiting period for silence and refusal. A card-wide pause is a separate choice with wider effects. |
| [D13](design.md#5-requests-agreements-and-orders) | Identity reveal | Put names in the pending request | Each person publishes a name after acceptance | B | A pending request stays anonymous. An offline participant delays the reveal. |
| [D14](design.md#6-the-24-hour-limit) | Expiry | Trust the device clock | Use Firestore request time on every acceptance | B | A late offline tap fails. Display expiry on access without scheduled server work. |
| [D15](design.md#5-requests-agreements-and-orders) | Agreement | Allow one editable approval | Use two votes tied to the same revision | B | A changed product or price needs both people’s approval again. Transfers remain external. |
| [D16](design.md#1-firestore-collections-and-examples) | Price calculation | Count all advertised savings | Use ordinary code and verified combination choices | B | Only permitted pairs and buyer cashback affect the estimate. Optional AI can suggest form values. |
| [D17](design.md#7-reads-writes-and-the-free-plan) | Free limits | Assume the full network fits | Measure actual reads and limit live rollout to a tested workload | B | One full spread can exceed the shared free read allowance. Use fictional data for the large demonstration. |
| [D18](design.md#10-demo-data-access-and-deployment) | Demo | Create live test accounts for judges | Use an in-memory data source behind the same screens | B | Judges can switch roles, reset and finish without sign-in, billing or real requests. |
| [D19](design.md#3-security-rules-in-simple-words) | Deletion | Delete the sign-in account first | Withdraw access and clean up before deleting login | B | Cleanup needs authenticated access. It must be resumable after a browser closes. |
| [D20](design.md#8-phases-and-ownership) | Weekly check | Rely on a visitor opening the app | Use a free scheduled GitHub Actions check for the public demo | B | It can check availability and run tests without live credentials or Firebase maintenance privileges. |
| D21 | Login configuration | Require real Firebase settings for all runs | Default development to a fictional emulator project | B | The seed command uses fixed local endpoints and refuses conflicting project settings. Live configuration and deployment require the owner's approval. |
| D22 | Private wallet controls | Add card visibility when circle sharing is built | Save visibility and pause preferences now | B | New cards start at level 0. No prepared records or live source documents are created until phase 2. |
| D23 | Discount storage | Save decimal numbers directly | Save amount and cap in whole paise, percentages in hundredths of a percent | B | Decimal input is parsed without floating-point rounding. Dates use local calendar date strings; blank cap means no limit. Company discounts show a reminder at the six-month anniversary of their last check. |
| D24 | Account deletion | Remove the profile without protecting against old sessions | Retire the UID atomically with profile removal | B | A minimal marker at `retiredAccounts/{uid}` contains only `retired: true`. It prevents old sessions from recreating personal data and allows the owner to retry Auth deletion. It retains the opaque account ID only. Recent authentication is required by the app and rules. |
| D25 | Concurrent wallet edits | Overwrite the latest record | Compare the saved version before updating | B | A stale edit cannot silently reverse another session's pause or visibility changes. Stable random record IDs allow identical retries without duplicate records. |
| D26 | Authentication input | Reject long numeric sequences in every input | Apply sensitive-number validation to stored profile and wallet fields | B | Firebase Authentication owns credential validation, including passwords created through hosted reset links. A valid password can contain ten or more consecutive digits. |
| D27 | Live Firebase project | Use the emulator for every environment | Keep separate emulator and approved Spark project settings | B | Live project `savetrio-hackathon` uses the Standard database in Mumbai, database deletion protection and tested private-wallet rules. Live web configuration stays in ignored `.env.live.local`. The loopback preview uses port 5174, while the emulator uses port 5173. Billing is disabled. The CLI enabled Firebase Authentication with Identity Platform and its [Spark limits](https://firebase.google.com/docs/auth/limits). |
| D28 | Responsive layout | Limit the app to a narrow phone shell | Adapt the same screens to the available width | B | Phones use stacked forms and horizontal tabs. Desktop screens use two-column sign-in and profile layouts, a wallet sidebar and a responsive record grid. Browser tests cover 320 px through 1920 px. |
| D29 | Website deployment timing | Wait until phase 4 to publish any website | Publish the tested phase 1 login and private wallet now | B | The owner requested early deployment. GitHub Actions builds and deploys from main only after CI passes, with approved Firebase web settings. The fictional demo and remaining R30 and R31 checks stay in their planned phases. |

### Purchase comparison (R4–R7)

Keep the draft in memory while editing and comparing. Match wallet brands, stores, banks and named variants exactly after trimming and ignoring case. A missing card shows a conditional option. Only a matching personal card contributes later cashback to the buyer. Enter an additional fixed cashback amount only when the same instant offer includes it.

Apply company savings first. Round each percentage to the nearest paisa, with half a paisa rounded up. Check the card minimum on the remaining merchandise price and add delivery once. Use the local calendar through the last valid day. Enter zero explicitly for free delivery, no minimum or no cap. Exclude EMI offers.

### Repeated project tasks

Keep four small skills in .agents/skills so each checkout uses the same instructions. Offer examples belong in tests. Privacy and feature checks report findings. Only the evidence skill writes to EVIDENCE.md, using verified details.

### Direct circle (R10–R14)

An invitation is a transferable link. The first signed-in recipient to answer consumes it. Firestore checks 48 hours against server time. Account cleanup replaces the link with a retired marker so its code cannot be reused. Links are independent of any messaging app. A block stops the two accounts from opening each other's invitations or reconnecting.

Both ready records and the pair change in one transaction. Removal clears both records and advances the generation. The pair keeps independent block flags. Each person stores their mark privately in users/{uid}/marks/{peer}, with the current generation, and their reach choice in users/{uid}/settings/circle. Missing settings mean off and trigger the first-connection question. Google photos use trusted image hosts. Other accounts use initials.

Direct friends may read users/{uid}/shared only while connected. Each confirmed label contains just the bank, card name and type. Every card change withdraws the label atomically. A new confirmation is required to share again. Cleanup deletes at most 20 cards per batch because the rules check one label per deletion. Indirect routes and request writes stay closed pending their separate checks.

### Shared card catalog (R3, R9)

Members must choose an entry from cardCatalog. Firestore checks the catalog ID, bank, name and type together on creation. Updates can change only visibility, pause status and version. Members can still manage older cards without catalog IDs. Visibility starts at Nobody. Only a signed-in active member with a project-provisioned catalogAdmins/{uid} record can create and edit a label. The separate #/admin login uses an in-memory Firebase session. Members see the latest labels when they open the catalog. Edits leave saved wallet copies alone. Clients cannot grant roles, list administrators or delete published entries. The catalog role gives no access to another wallet. Account IDs and wallet settings stay out of catalog labels.

The owner requested a live test circle of 50 fictional accounts plus one separate catalog admin. The members form a ring with two neighbours each and reach enabled. The regular seed commands remain emulator-only.

### R14–R17 · Local prepared search

Use the existing random wallet ID to recognize a returning card. Keep one summary per connection and compare private outgoing contents across restarts. Restrict publication to the fictional emulator project while the verified route design is pending. Restrict card entries to anonymous fields and reject malformed records. Compare capped answers separately from exhaustive results when more than three codes compete for one type. See [measurements and limits](design.md#prepared-search-in-the-local-emulator-r14r17).

The privacy review found that arbitrary card labels could carry a hidden name and private comparison copies retained labels. Validate the bank, type and variant against the card catalog. Use only the discount category for direct eligibility. Save one SHA-256 digest per destination in private settings. Keep the owner's level out of the direct shared label. The publisher reads the level from its own wallet. Catalog checks cannot prove that a particular owner authorized a route.
