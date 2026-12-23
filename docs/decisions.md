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
