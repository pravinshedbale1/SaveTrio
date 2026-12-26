# Savetrio — Requirements

## 1. Project details

| Item | Details |
| --- | --- |
| Project name | Savetrio |
| About | A web app that finds the lowest possible purchase price using your cards, company and family discounts, and help from people in your circle up to three levels away. |
| Author | Pravin Shedbale |
| Date | 23 December 2026 |
| Document version | 1.0 |
| Live link | [Savetrio on GitHub Pages](https://pravinshedbale1.github.io/SaveTrio/) |
| Hackathon | Build with Codex by GeeksforGeeks and OpenAI |
| Time and team | One month, one developer |

This is the main requirements document for version 1. The [project idea](idea.md) and [competitor research](research.md) provide the background. The latest rules in this document apply when the earlier idea contains a different rule.

## 2. Problem

1. People waste time checking the same product on several shopping websites.
2. Different stores offer different bank discounts, and shoppers may lack the right card.
3. Messages in office, friend and family groups often go unanswered.
4. People may discover a company or family discount after buying the product.
5. Shoppers need a simple way to compare the actual cost and find someone who can help.

**Real-life example**

When I want to buy an iPhone, I check Amazon, Flipkart and other stores, then ask my groups whether anyone has the right card. Suppose a phone costs ₹70,000 and an eligible HDFC card gives an instant discount of ₹4,000. Finding someone who can use that offer could reduce the price to ₹66,000. Savetrio would help me find that person and compare the saving before making a decision.

## 3. Goals

| Goal | How to measure it |
| --- | --- |
| Find the best purchase option | Given at least three stores, show every valid option in order of estimated cost, with correct calculations for all test examples. |
| Find help quickly | Show matching helpers in under 3 seconds on a normal internet connection in a test with 20 direct connections and routes up to level 3. |
| Reduce database reads | Find possible helpers by reading 20 prepared circle records for a user with 20 direct connections, without walking through every friend's circle during the search. |
| Protect users' privacy and choices | Pass all tests for visibility, reach-through permission, blocks, expired requests and hiding indirect identities before acceptance. |
| Make the project easy to judge | A visitor can complete the full fictional purchase story on the public demo, without signing in, in 5 minutes or less. |

## 4. Users

| User | What they need |
| --- | --- |
| Buyer | Find the lowest possible price, understand all charges and discounts, discover eligible helpers, and request help without sending messages to many groups. |
| Card owner | Control who can discover each card, decide whether to help, check the offer, agree on purchase terms and place the order personally. |
| People in the middle | Decide whether their friends can reach their circles through them. They should have no work to do when a request passes directly to an eligible helper. |
| Judge | Open the live demo without an account. Explore all three levels, the saving calculation, privacy choices, requests, an agreement and order tracking using fictional people. |

## 5. Existing and new

The comparison below follows [research.md](research.md), first researched on 22 December 2026 and checked again on 23 December 2026. It reflects public websites, app listings and historical announcements. The phrase “Not seen in the apps I checked” describes the limits of this research. It is not a claim that a feature has never existed anywhere.

| Point | Which app already has it | What is new in Savetrio | Link |
| --- | --- | --- | --- |
| Price comparison, price history, coupons and alerts | BuyHatke | Price comparison already exists. Savetrio manually compares entered store prices and adds the user's eligible savings. | [BuyHatke](https://apps.apple.com/in/app/buyhatke-ai-shopping-assistant/id895452619) |
| Cashback on shopping | CashKaro | Cashback already exists. Savetrio calculates expected buyer cashback and includes its allocation in the purchase agreement. | [CashKaro](https://apps.apple.com/in/app/cashkaro-cashback-coupons/id1463033851) |
| Finding the best personal card and rewards | SaveSage | Personal card optimization already exists. Savetrio also uses company and family discounts and eligible helpers. | [SaveSage](https://savesage.club/) |
| Matching buyers and card owners | CardMatch | Approval and payment by the card owner already exist. Savetrio finds owners through the buyer's own circle. | [CardMatch](https://www.subspace.money/card-sharing) |
| Friends and family seeing card types and offers | benny (2024) | This already existed. Savetrio adds owner-controlled visibility across three levels. Benny's current listing focuses on AI fashion search. | [2024 blog](https://www.appbenny.com/post/how-to-share-online-shopping-bank-card-offers-with-friends), [Google Play](https://play.google.com/store/apps/details?hl=en_IN&id=com.save.socialapp) |
| Finding a suitable card in a private group | Xare Clubs, historical Credwise | Group-based card discovery already exists. Savetrio follows permitted relationships through three defined levels. | [Xare](https://play.google.com/store/apps/details?hl=en_IN&id=co.xare.tribe), [Credwise](https://www.appbrain.com/app/credwise/com.credwise.android) |
| Sharing card access without showing sensitive card details | Xare | Concealing card details already exists. In Savetrio the card owner places the order personally without granting card access. | [Xare](https://www.xare.co/) |
| Finding a better price using personal and other people's cards | Credwise (historical) | This already existed. Savetrio also checks company and family discount eligibility and permitted relationships. | [Historical announcement](https://www.linkedin.com/posts/bulbul-rani-555762107_credwise-apps-on-google-play-activity-6957743370035163136-3LSd) |
| Extending card help beyond direct friends | Credwise (historical proposed expansion) | A wider community was already proposed. A defined three-level personal network was not seen in the apps I checked (23 December 2026). | [Credwise product pitch](https://pitchwall.co/product/credwise) |
| Combining offers and separating upfront cost from cashback | Save8 AI, CashKaro (extra cashback alongside bank offers) | Combined savings and cost breakdowns already exist. Savetrio adds company and family eligibility, actual cards and circle helper information to its calculation. | [Save8](https://www.save8.ai/), [CashKaro](https://apps.apple.com/in/app/cashkaro-cashback-coupons/id1463033851) |
| Finding helpers up to three defined levels through people the buyer knows | Related group discovery in Xare and Credwise | Not seen in the apps I checked (23 December 2026). | [Xare](https://play.google.com/store/apps/details?hl=en_IN&id=co.xare.tribe), [Credwise](https://pitchwall.co/product/credwise) |
| Hiding level 2 and 3 names until acceptance | CardMatch has request approval | This specific rule was not seen in the apps I checked (23 December 2026). | [CardMatch](https://www.subspace.money/card-sharing) |
| Maximum visibility level for each card and a reach-through switch | benny has card-type sharing, Xare has private groups | These distance-based controls were not seen in the apps I checked (23 December 2026). | [benny](https://www.appbenny.com/post/how-to-share-online-shopping-bank-card-offers-with-friends), [Xare](https://www.xare.co/) |
| Company and family discount eligibility alongside bank offers | Save8 AI compares bank and other payment offers | Explicit company and family eligibility in this combined calculation was not seen in the apps I checked (23 December 2026). | [Save8](https://www.save8.ai/) |
| One result showing the price, helper and connection level | Save8 AI compares prices, Credwise used loved ones' cards | This particular combination was not seen in the apps I checked (23 December 2026). | [Save8](https://www.save8.ai/), [Credwise announcement](https://www.linkedin.com/posts/bulbul-rani-555762107_credwise-apps-on-google-play-activity-6957743370035163136-3LSd) |
| Agreement on amount paid, cashback and returns before ordering | CardMatch specifies that the owner keeps cashback and rewards | A mutual agreement covering all three items was not seen in the apps I checked (23 December 2026). | [CardMatch](https://www.subspace.money/card-sharing) |
| Private declines with the same no-help message | CardMatch supports owner approval | This specific decline behavior was not seen in the apps I checked (23 December 2026). | [CardMatch](https://www.subspace.money/card-sharing) |
| Saving confidence labels | Save8 AI displays possible payment offers | The three labels “May work”, “Card owner checked” and “Seen at checkout” were not seen in the apps I checked (23 December 2026). | [Save8 AI](https://apps.apple.com/in/app/save8-ai-lowest-price-finder/id6759316184) |

The unidentified “Share Credit Cards with Friend” app remains unverified. The historical Credwise app is no longer available on Google Play according to the sources recorded in the research.

## 6. Full story

All the people, prices and offers in these three examples are fictional. Assume a phone costs ₹70,000, delivery is free, and an eligible HDFC credit card gives an instant discount of ₹4,000. The examples assume the bank and store permit the purchase arrangement.

### Level 1 — Direct friend

1. Rahul registers, adds his HDFC credit card and selects level 1 visibility. The card starts with “Nobody” visibility when it is added.
2. The buyer and Rahul connect using an invite link and mark each other as friends.
3. The buyer creates a new purchase, enters the phone price, delivery charge and bank offer, and selects **Find options**.
4. Savetrio displays “Rahul has an HDFC credit card (Level 1)” and a possible cost of ₹66,000.
5. The buyer sends Rahul a request. Rahul checks the offer and accepts it before the request expires.
6. Both check the bank and offer rules and agree on the phone, price, cashback and return terms. The buyer sends ₹66,000 to Rahul outside Savetrio.
7. Rahul uses his own card to order the phone. The two people update the tracking status as the purchase progresses.
8. When the phone is delivered and both are satisfied, they mark the purchase as finished.

### Level 2 — Friend of a friend

1. Amit registers, adds his HDFC credit card and selects level 2 visibility after reading the identity warning.
2. The buyer is connected to Rahul, and Rahul is connected to Amit. Rahul enables “My friends can reach my circle through me.”
3. The buyer enters the phone and the offer in Savetrio. The buyer and Rahul lack the eligible card.
4. Savetrio uses prepared records to display “Someone in Rahul's circle has an HDFC credit card (Level 2)” with the possible ₹4,000 saving.
5. The buyer selects **Ask**. The request goes directly to Amit, who sees the product and possible saving, with the buyer described as someone from Rahul's circle.
6. Amit checks the offer and says yes. Savetrio reveals Amit's and the buyer's names to each other. Rahul has no action to take.
7. Both agree on the purchase terms and check the bank and offer rules. The buyer reads the warning about sending money to someone they may not know closely.
8. The buyer sends ₹66,000 outside the app. Amit places the order himself with his card.
9. They track money sent, ordered and delivered, and mark the purchase as finished. If a return is needed, they follow their agreed return and refund terms.

### Level 3 — One more connection away

1. Neha registers, adds her HDFC credit card and selects level 3 visibility after reading the identity warning.
2. The buyer is connected to Rahul, Rahul to Amit, and Amit to Neha. Rahul and Amit both enable reach-through.
3. The buyer enters the phone and offer. None of the buyer's permitted closer connections has an eligible card in this example.
4. Savetrio displays “Someone in Rahul's circle has an HDFC credit card (Level 3)” and the possible cost of ₹66,000. Neha's name and Amit's involvement in this route remain hidden.
5. The buyer's request goes directly to Neha. Rahul and Amit have no action to take.
6. Neha checks the offer and accepts. The buyer and Neha can now see each other's names.
7. Both agree to the purchase terms and review the bank and offer rules. The buyer reads the indirect-helper payment warning.
8. The buyer sends ₹66,000 outside the app, and Neha orders using her own card.
9. They track the purchase until it is finished, cancelled or refunded according to their agreement.

For all three stories, the saving is an estimate until the offer is checked. If the owner declines or the request expires, the buyer sees “No help found”.

## 7. Requirements, phase wise

Every requirement has one number. “Existing” means a common feature or approach with prior examples. “New” means the specific feature or combination proposed for Savetrio was not seen in the reviewed competitor sources, as described in section 5. Technical and project tasks use existing methods.

### Phase 1 — Works alone

#### R1 — Google sign-in

- **What it does** — Lets a user register or sign in with their Google account using Firebase Authentication.
- **Why it is needed** — Makes it quick to start and return to the app.
- **Existing or new** — Existing.
- **It's done when...**
  - A new Google user can sign in and access their own account.
  - A returning user can see their saved data after signing in again.
  - The user can sign out, and private pages require sign-in.

#### R2 — Email and password registration

- **What it does** — Lets a user register with their name, email address and password, then sign in with the same account.
- **Why it is needed** — Supports users without Google sign-in and allows several fictional test accounts for the circle.
- **Existing or new** — Existing.
- **It's done when...**
  - Valid details create an account using Firebase Authentication.
  - Invalid details and incorrect passwords show a clear message.
  - Two email accounts have separate private data.
  - Passwords are handled by Firebase Authentication and never saved in the app database or repository.

#### R3 — My cards

- **What it does** — Lets users add, view, edit and delete cards by bank name, card name and credit or debit type.
- **Why it is needed** — Savetrio needs to know which offers match the user's actual cards.
- **Existing or new** — Existing (SaveSage and historical benny).
- **It's done when...**
  - A user can add both a credit card and a debit card, edit them and delete them.
  - Choose a card name from the administrator’s list when adding or editing a card. Use the same list for purchase offers. Choose “Any card” only when the offer covers every variant of the selected bank and type.
  - Card records contain the required names and type. They never contain card numbers, CVVs, expiry dates, PINs or OTPs.
  - All newly added cards have “Nobody” visibility, including cards added before phase 2 is completed.

#### R4 — My company and family discounts

- **What it does** — Lets users add, view, edit and delete company and family discounts with their eligibility rules.
- **Why it is needed** — A company or family benefit may make a purchase cheaper than a bank offer alone.
- **Existing or new** — New (explicit company and family eligibility alongside cards).
- **It's done when...**
  - A discount records its brand, fixed amount or percentage, maximum limit, last valid date and who can use it (Only me, Family, Friends or Not sure).
  - Employee discounts record whether the user still works there (Yes or No).
  - Expired discounts and employee discounts from a company the owner no longer works for are excluded from savings.
  - A user can compare their own eligible discounts in a purchase. An unconfirmed discount is marked “May work”.

#### R5 — New purchase

- **What it does** — Lets the user manually enter a product, store prices, delivery charges and offers.
- **Why it is needed** — Each store may have a different total price and different offer conditions.
- **Existing or new** — Existing (price and offer comparison).
- **It's done when...**
  - A user can enter the same product at two or more stores or use just one store.
  - An offer can record the eligible bank and card type or variant, the amount or percentage, maximum limit, minimum purchase amount, validity and relevant conditions.
  - An offer records whether it is an instant discount or cashback, and whether it can be used with another offer (Yes, No or Not sure). A company or family discount also has a compatibility choice.
  - Prices and delivery charges reject negative or invalid values, and missing required data produces a clear message.
  - The user can edit a purchase before comparing options again.

#### R6 — Price calculation using my own discounts

- **What it does** — Calculates eligible purchase options using the buyer's own cards and company or family discounts.
- **Why it is needed** — The shopper needs correct and understandable savings calculations.
- **Existing or new** — Existing (combined offer calculation exists in Save8 AI). The calculation follows Savetrio's eligibility and compatibility rules.
- **It's done when...**
  - The app calculates the product price plus delivery charge, subtracts valid instant discounts, and shows the final amount to pay now.
  - It calculates cashback separately and subtracts only expected cashback belonging to the buyer when calculating the estimated effective cost.
  - It checks brand, card match, minimum spend, maximum discount and expiry, using the stated offer conditions.
  - An order has a maximum of one company or family discount and one card offer. Both must belong to the buyer in phase 1.
  - It combines these two offers only when both compatibility choices are Yes. No or Not sure on either offer prevents combining them. Eligible individual offers can still be displayed.
  - A ₹70,000 product with ₹0 delivery and a valid ₹4,000 instant card discount gives ₹66,000 to pay now.
  - A ₹70,000 product with ₹100 delivery and eligible later cashback of ₹2,000 gives ₹70,100 to pay now and an estimated effective cost of ₹68,100.
  - A valid ₹10,000 company discount plus ₹4,000 instant card discount on a ₹70,000 product gives ₹56,000 when both explicitly allow combining and neither has another limiting condition. Changing either to No or Not sure removes that combination.
  - Missing, expired, incompatible and ineligible offers are covered by calculation tests. Normal code performs every calculation, including in the bonus phase.

#### R7 — Results page

- **What it does** — Compares all entered stores and shows their eligible options from cheapest to most expensive by estimated effective cost.
- **Why it is needed** — The user should understand the price and possible savings before choosing where to buy.
- **Existing or new** — Existing for price ranking and a clear cost breakdown (BuyHatke and Save8 AI). Confidence labels are new to the reviewed sources.
- **It's done when...**
  - Each option shows its store, product price, delivery charge, instant discounts, pay-now amount, cashback later and estimated effective cost.
  - Results include the price without extra offers, eligible single offers and allowed combinations, sorted by estimated effective cost.
  - An unconfirmed option shows “May work”. For the buyer's own purchase, the buyer can mark an option “Seen at checkout” after checking it at the store.
  - “Card owner checked” is supported for helper options when the owner confirms the offer in phase 3.
  - The app explains that prices and offers can change and never promises a guaranteed saving.

#### R8 — Delete my data

- **What it does** — Lets a signed-in user delete their account and personal data after confirming the action.
- **Why it is needed** — Users should have control over what they have shared and stored.
- **Existing or new** — Existing.
- **It's done when...**
  - The user sees a clear confirmation before permanent account deletion.
  - Their authentication account, personal profile, cards, discounts and saved purchases are removed from active use.
  - As phases 2 and 3 are added, deletion also revokes circle access, removes their entries from prepared records, closes open related requests and removes their personal data from shared records where appropriate.
  - A deleted user cannot be found as a new helper, and their old account cannot sign in.
  - Dangerous or incomplete deletion attempts show a clear error, and the user can retry safely.

#### R9 — App foundations and privacy

- **What it does** — Builds a mobile-friendly app using React, TypeScript, Vite and Tailwind CSS, with Firebase Authentication and Cloud Firestore on Spark.
- **Why it is needed** — The solo project must remain usable, private and free to run within the planned hosting and database limits.
- **Existing or new** — Existing.
- **It's done when...**
  - The phase 1 app adapts to phone, tablet and desktop screens, including at 360 px width without sideways scrolling. Wider screens use the available space for navigation, forms and record grids.
  - Users can read and change their own private data. Tests confirm that another account cannot access it by calling Firestore directly without permission.
  - All later phases follow the same access rules for new data, including circle records and agreements.
  - The app uses simple English, shows a loading state and handles slow connections, failed saves and quota errors clearly. Retrying a failed action does not create duplicate records.
  - The app uses only Firebase's free Spark plan for authentication and the database, without Cloud Functions, a billing card or payment processing.
  - The public repository contains no office code, real customer data, stored passwords or secret keys.

**End of phase 1:** One person can sign in, add cards and discounts, compare stores, and find the best option available to them.

#### R9a — Application administrator

An appointed administrator with a verified email can open Admin and change shared settings. The first two sections cover cards and registrations.

- Maintain one list of approved card names for the wallet and purchase offers. Changes apply to open forms. Retired names stay on existing cards until their owners change them or delete the card.
- Pause or reopen new app profiles for both Google and email registration. Existing users retain access. Display the pause on the login screen.
- Only the project owner or a trusted operator with console access can appoint and revoke administrators. A user cannot grant themselves a role. Private account and wallet access stays owner-only.
- Reject conflicting saves and report errors. Test both allowed and denied database actions, including after role removal.
- Add future admin sections as their requirements are approved. Each section needs defined permissions, validation and tests.


| Requirement number | Name | Phase | Existing or new | Status |
| --- | --- | --- | --- | --- |
| R1 | Google sign-in | 1 | Existing | Emulator verified; live provider and popup verified; owner sign-in pending |
| R2 | Email and password registration | 1 | Existing | Emulator verified; live provider and invalid login verified; owner registration pending |
| R3 | My cards | 1 | Existing | Implemented and verified locally |
| R4 | My company and family discounts | 1 | New | Wallet and matching active discounts implemented |
| R5 | New purchase | 1 | Existing | Manual entry and editing verified locally |
| R6 | Price calculation using my own discounts | 1 | Existing | Own-card estimates and conditional card options tested |
| R7 | Results page | 1 | Existing, with new confidence labels | Ranked breakdown verified locally. Checkout confirmation pending |
| R8 | Delete my data | 1 | Existing | Current records and login deletion verified locally; purchase cleanup pending |
| R9 | App foundations and privacy | 1 | Existing | Private wallet and responsive phone, tablet and desktop layouts verified locally; live Spark project and rules verified; owner data test pending |
| R9a | Application administrator | 1 | New | Card names and registration controls tested locally. Live setup pending |

### Phase 2 — My circle and three levels

#### R10 — Invite and accept

- **What it does** — Lets a user create an invite link that another signed-in user can accept to become a direct connection.
- **Why it is needed** — The circle should be made up of people connected by invitation.
- **Existing or new** — Existing (Xare Clubs provide group invitations).
- **It's done when...**
  - Two test users become direct connections after the invite is accepted.
  - Opening the link alone does not add a connection before acceptance.
  - Invalid invites, self-invites and repeated acceptance are handled without creating unwanted or duplicate connections.

#### R11 — Family or friend mark

- **What it does** — Lets each user mark their direct connections as Family or Friend and change this choice.
- **Why it is needed** — Some discounts are only available to family members or friends.
- **Existing or new** — New in the context of Savetrio's discount eligibility rules.
- **It's done when...**
  - A user can mark one connection as Family and another as Friend.
  - Changing the mark changes which eligible discounts the connected person can discover under R17.
  - The discount holder's chosen relationship mark is used to determine eligibility for their discount.

#### R12 — Remove and block

- **What it does** — Lets users remove direct connections and block people.
- **Why it is needed** — Users must be able to stop unwanted access and requests.
- **Existing or new** — Existing.
- **It's done when...**
  - Removing a connection removes access through that connection.
  - Blocking prevents either person from discovering or sending new requests to the other, even through an indirect route.
  - A blocked user cannot reconnect through an invite while the block is active.
  - Withdrawn access and affected pending requests are invalidated, and old circle records cannot allow a new request that violates a block.

#### R13 — Card visibility

- **What it does** — Lets the owner choose who can discover each individual card, up to a maximum of three levels.
- **Why it is needed** — The owner decides how far card information travels.
- **Existing or new** — New (per-card visibility based on relationship level).
- **It's done when...**
  - Each card has four choices (Nobody, Level 1, Level 2 and Level 3). Nobody is the default.
  - Cards set to Level 1 can be found only by direct connections. Level 2 and 3 allow the relevant closer levels and the selected maximum level.
  - Before selecting Level 2 or Level 3, the owner sees “Your name is not shown, but people may guess it is you.”
  - Changing visibility on one card leaves the owner's other cards under their own selected settings.
  - Reducing visibility withdraws access beyond the newly selected level.

#### R14 — Circle reach-through switch

- **What it does** — Lets each user turn “My friends can reach my circle through me” on or off.
- **Why it is needed** — People in the middle decide whether others can reach more of their circle through them.
- **Existing or new** — New (intermediary control of permitted connection routes).
- **It's done when...**
  - The switch starts off. A direct connection can still discover the user's own shared cards according to their visibility.
  - A level 2 route works only if its intermediary has reach-through enabled.
  - A level 3 route works only if both intermediaries have it enabled.
  - Turning either intermediary's switch off stops discovery and new requests through that route.

#### R15 — Prepared circle records

- **What it does** — Maintains one prepared summary record for each of a user's direct connections. It describes reachable cards, eligible direct company and family discounts, and the level of help.
- **Why it is needed** — With 20 connections per person, a naive three-level search could visit up to 8,420 entries (20 + 400 + 8,000). Prepared records reduce the work needed during purchase searches.
- **Existing or new** — Existing approach for faster database lookup, applied to Savetrio's three-level circle.
- **It's done when...**
  - A user with 20 direct connections has 20 prepared summary records for circle lookup.
  - Searching reads those records without visiting the whole three-level network on every purchase search.
  - Updates to cards, discounts, relationship marks, connections, blocks, account deletions, visibility and reach-through permissions update or invalidate affected records.
  - Old records cannot expose withdrawn information or create unauthorized requests. Any uncertain match is rechecked and withdrawn if it no longer follows the rules.
  - Duplicate routes and cycles are handled safely. No record allows discovery of a person's own card as someone else's card.
  - The summary records and request routing protect indirect identities in Firestore as well as in the interface. The buyer cannot use a direct database read to obtain hidden names or identify hidden helpers.

#### R16 — Find card help up to three levels

- **What it does** — Finds eligible cards from the user's permitted circle and adds related savings options to the results.
- **Why it is needed** — A shopper may be able to save through someone they know directly or indirectly.
- **Existing or new** — New (three defined levels and the associated privacy rules).
- **It's done when...**
  - A level 1 result can read “Rahul has an HDFC credit card (Level 1)”.
  - A level 2 or 3 result can read “Someone in Rahul's circle has an HDFC credit card (Level 2)” or the equivalent for Level 3. Only the buyer's direct connection is named.
  - A level 4 or longer route is never included. Visibility, permissions and blocks are respected at every step of a valid route.
  - Finding the same card through two routes produces one result at the nearest permitted level. Two distinct eligible cards may produce different options even if they have the same bank and card type.
  - The user's own cards never appear as circle help, including when the circle contains a loop back to the user.
  - The results rank potential circle savings alongside the buyer's own options and show the possible cost, helper or circle and level.
  - A search with 20 direct connections meets the speed and prepared-record goals in section 3 under the stated test conditions.

#### R17 — Company and family discounts from level 1

- **What it does** — Finds eligible company or family discounts held by direct connections and adds their potential savings to the result.
- **Why it is needed** — Employee and family discounts are an essential way to save in Savetrio.
- **Existing or new** — New (company and family eligibility included in circle-based price comparison).
- **It's done when...**
  - A direct connection with a valid Family discount is offered as potential help only to people the discount holder has marked as Family.
  - A Friends discount is available only to people the holder has marked as Friend. Only me and Not sure discounts are never shown to another user.
  - An expired discount or an employee discount from a company the holder no longer works for is never offered as help.
  - Discounts from people at levels 2 or 3 are never shown, even with both reach-through switches enabled.
  - An eligible result displays the holder, Level 1 and the estimated saving. The holder must still confirm that the benefit can be used for the particular purchase.

**End of phase 2:** A person can invite people, manage their circle and see which permitted person may help with a purchase and at which level.

| Requirement number | Name | Phase | Existing or new | Status |
| --- | --- | --- | --- | --- |
| R10 | Invite and accept | 2 | Existing | Not started |
| R11 | Family or friend mark | 2 | New | Not started |
| R12 | Remove and block | 2 | Existing | Not started |
| R13 | Card visibility | 2 | New | Not started |
| R14 | Circle reach-through switch | 2 | New | Not started |
| R15 | Prepared circle records | 2 | Existing | Not started |
| R16 | Find card help up to three levels | 2 | New | Not started |
| R17 | Company and family discounts from level 1 | 2 | New | Not started |

### Phase 3 — Ask and agree

#### R18 — Send a help request

- **What it does** — Sends the selected purchase and offer details directly to the card owner or eligible direct discount holder.
- **Why it is needed** — The person who can help should make their own decision without involving people in the middle.
- **Existing or new** — Existing (CardMatch and historical Credwise).
- **It's done when...**
  - A buyer can select Ask on an eligible result and the request reaches the correct owner.
  - The request contains the product, store, price, applicable offer, estimated saving and level of help.
  - People in the middle have no action to perform and do not receive requests for cards they do not own.
  - Permission, eligibility and offer validity are checked again before creating the request. Blocked, withdrawn, expired or ineligible help cannot receive a new request.
  - Repeated clicks and retries do not send duplicate open requests for the same buyer, helper and purchase option.

#### R19 — Request responses and expiry

- **What it does** — Lets the owner reply Yes, Not now or Don't ask me for this card. A request expires after 24 hours or when the offer ends, whichever comes first.
- **Why it is needed** — The owner controls whether to help, and the buyer needs a clear outcome.
- **Existing or new** — Existing for approval (CardMatch). The private decline rule is new to the reviewed sources.
- **It's done when...**
  - Yes accepts an eligible open request. Not now closes it without accepting.
  - Don't ask me for this card closes the request and prevents future requests from that buyer for the selected card.
  - An unanswered request cannot be accepted after 24 hours. An offer ending sooner causes the request to expire sooner.
  - Declined, unanswered and expired requests display the same buyer-facing message, “No help found”, without revealing the refusing person's identity or decision.
  - The owner can mark an offer as checked, which changes the result's confidence to “Card owner checked”. When the person placing the order sees the saving at the store's checkout, they can mark it “Seen at checkout”. Saying yes alone does not confirm the saving.
  - An expired or already closed request cannot be reopened through a late response.

#### R20 — Reveal names after acceptance

- **What it does** — Reveals the names of a level 2 or 3 buyer and helper to each other only after the owner says Yes.
- **Why it is needed** — People can consider helping without exposing their identity to an indirect connection first.
- **Existing or new** — New (identity disclosure after consent across levels).
- **It's done when...**
  - Both sides see only the appropriate circle description and purchase information before acceptance. The indirect helper's and buyer's identities are protected in the data layer.
  - After acceptance, both people can see each other's names on that request.
  - A declined or expired request never reveals the participants' names to each other at levels 2 and 3.
  - Another account, including someone in the middle, cannot read the private request or agreement without permission.

#### R21 — In-app notifications

- **What it does** — Shows small notifications inside the app for relevant request, agreement and tracking events.
- **Why it is needed** — Users should know when their attention is needed.
- **Existing or new** — Existing.
- **It's done when...**
  - Owners receive a notification for a new incoming request. Buyers receive a safe notification when a request is accepted or no help is found.
  - Agreement changes, acceptance and tracking updates generate relevant in-app notifications to the participants.
  - A user can mark a notification as read and see unread notifications after signing in again.
  - Notifications follow the same identity and privacy rules as requests.

#### R22 — Combine discounts with one helper

- **What it does** — Calculates eligible combinations of a company or family discount and card offer using the buyer's own benefits and at most one helper.
- **Why it is needed** — Using compatible offers together could lower the purchase price further.
- **Existing or new** — New combination of company and family eligibility, permitted helper and price calculation. Combining offers itself already exists.
- **It's done when...**
  - The app considers at most one company or family discount and one card offer for each order.
  - It allows both offers from the buyer, one from the buyer and one from a single eligible helper, or both from the same eligible helper.
  - It rejects combinations needing two different helpers.
  - It includes two discounts together only if both explicitly say Yes, can be used together. No or Not sure on either prevents the combination.
  - A helper's company or family discount is used only at level 1 and only when its eligibility rules permit the buyer to use it.
  - The combination is shown with the full calculation, offer conditions, expected cashback, level, and required helper. Any unconfirmed allocation of helper cashback is excluded from the buyer's effective cost.
  - The intended person who places the order must be permitted to use both offers under the bank, company and store terms. The card owner personally places the order when their card is used.

#### R23 — Agreement page

- **What it does** — Records the same purchase agreement for both parties before the order, including price, cashback and return rules.
- **Why it is needed** — Both people need to know what they have agreed to before money is sent or an order is placed.
- **Existing or new** — New (mutual agreement covering the payment amount, cashback and returns).
- **It's done when...**
  - An accepted request allows the buyer and helper to review the product, store, expected price, amount to pay, who receives cashback, and cancellation, return and refund terms.
  - Both users must confirm the same agreement before recording money sent or ordered.
  - A change to the price or product after agreement removes both previous approvals and requires both users to agree again before proceeding. Changes to other agreed terms also require both approvals again.
  - Cashback going to the card owner is excluded from the buyer's effective cost unless the agreed terms say that amount will be passed to the buyer.
  - The app clearly states that actual payment and ordering take place outside Savetrio and that the card owner orders personally when their card is used.

#### R24 — Simple purchase tracking

- **What it does** — Lets the two participants record the progress of an agreed order.
- **Why it is needed** — The buyer and helper need a shared view of the purchase after agreeing to help.
- **Existing or new** — Existing (order status tracking is a common feature).
- **It's done when...**
  - Tracking supports Money sent, Ordered, Delivered, Finished, Cancelled and Refund.
  - A buyer can record that money was sent, the helper can record that the order was placed, and both can see relevant progress updates.
  - The participants can finish a delivered order or record a cancellation and refund according to their agreement.
  - The app prevents invalid status changes, such as recording an order before both have agreed.
  - Tracking records participants' confirmations. It never processes payment, orders or refunds through Savetrio.

#### R25 — Bank rules and payment safety warnings

- **What it does** — Shows clear warnings about bank and store rules and the risks of sending money to indirect helpers.
- **Why it is needed** — Users must understand the terms and risks before committing to a purchase.
- **Existing or new** — Existing safety practice.
- **It's done when...**
  - Before proceeding with another person's card offer, the participants see a warning to check issuer, store and benefit terms and proceed only when the arrangement is permitted. The warning links to the [SBI Cardholder Agreement](https://www.sbicard.com/en/cardholder-agreement.page) as one example.
  - Before recording money sent or proceeding to payment with a level 2 or 3 helper, the buyer sees a clear warning about trust and refund risks when paying someone they may not know closely.
  - Both participants acknowledge the applicable warnings before proceeding with the agreement and money-sent/ordered stages.
  - Savetrio never collects card credentials, lets another person use the owner's card, sends money, holds funds, charges commission or promises a guaranteed saving.

**End of phase 3:** Two people can request and accept help, agree on a permitted purchase, track it and finish or record a return.

| Requirement number | Name | Phase | Existing or new | Status |
| --- | --- | --- | --- | --- |
| R18 | Send a help request | 3 | Existing | Not started |
| R19 | Request responses and expiry | 3 | Existing, with new private decline rules | Not started |
| R20 | Reveal names after acceptance | 3 | New | Not started |
| R21 | In-app notifications | 3 | Existing | Not started |
| R22 | Combine discounts with one helper | 3 | New | Not started |
| R23 | Agreement page | 3 | New | Not started |
| R24 | Simple purchase tracking | 3 | Existing | Not started |
| R25 | Bank rules and payment safety warnings | 3 | Existing | Not started |

### Phase 4 — Ready for judges

#### R26 — Demo page with fictional people

- **What it does** — Provides an interactive public demo of the full story with fictional people, cards, discounts and offers.
- **Why it is needed** — Judges should be able to understand and try Savetrio without creating an account or inviting real friends.
- **Existing or new** — Existing (public product demos are common).
- **It's done when...**
  - A logged-out visitor can open the demo and finish a simulated purchase in 5 minutes or less.
  - The demo shows level 1, 2 and 3 help, card visibility, company discounts, cost calculations, accepted and declined requests, identity reveal, agreement and tracking.
  - Visitors can explore and reset the fictional story without changing real user data or sending real requests or money.
  - The demo clearly identifies its fictional data and works on a phone.

#### R27 — Tests and review

- **What it does** — Tests completed features and reviews the app, especially calculations, privacy, permissions and failure cases.
- **Why it is needed** — Judges need evidence that the main features work and the rules are enforced.
- **Existing or new** — Existing.
- **It's done when...**
  - The app builds successfully and tests pass for phases 1–3 and the demo.
  - Tests cover valid and invalid prices, offer limits, cashback, combining offers, levels, visibility, disabled switches, blocked paths, duplicate paths, deletion and stale circle records.
  - Tests cover request expiry, silent declines, hidden identities, changed agreements, invalid tracking updates and network failures.
  - Access tests check that Firestore rejects unauthorized reads and writes, including attempts to bypass the interface.
  - The results of a code and privacy review are recorded, and issues that prevent the agreed core features from working are fixed.

#### R28 — README and screenshots

- **What it does** — Documents the project, how it works and how someone can run or try it.
- **Why it is needed** — A judge or developer should understand Savetrio quickly from its public repository.
- **Existing or new** — Existing.
- **It's done when...**
  - The README explains the problem, three ways to save, three levels, planned differentiators, technology, setup, live link and demo instructions.
  - It links to the idea, research, requirements and hackathon evidence.
  - Screenshots show the main screens and demo story using fictional data.
  - Instructions are checked from a clean setup, and public files contain no secrets or real customer details.

#### R29 — Codex hackathon stage evidence

- **What it does** — Records the work performed with Codex for the eight required hackathon stages.
- **Why it is needed** — The submission needs to show how Codex was used throughout development and why each model and level was selected.
- **Existing or new** — Existing project documentation practice.
- **It's done when...**
  - All eight stages, Understand, Plan, Build, Test, Review, Document, Ship and Automate, have an entry.
  - Each entry includes the actual Codex model and reasoning level used, why they were selected, the date, the work completed and links to relevant evidence.
  - Evidence is recorded as the stages happen and collected for submission in phase 4. Unknown model or level information is identified and checked instead of invented.

#### R30 — Live site on GitHub Pages

- **What it does** — Publishes the web app from a new public GitHub repository using GitHub Pages, with Firebase Spark for login and storage.
- **Why it is needed** — The judges and other users need an accessible live version without paid hosting.
- **Existing or new** — Existing.
- **It's done when...**
  - The repository is public and contains the new project, and GitHub Pages serves the built app at its live HTTPS link.
  - The demo works without login, and Google and email authentication work on the live site.
  - Navigation, direct links and page refreshes work on GitHub Pages, including when the site is served under the repository path.
  - The deployed site uses a static Vite build, and the app and hosting remain within the selected free plans.
  - The live URL is added to the README and this document.

#### R31 — Automated weekly check

- **What it does** — Runs a scheduled weekly check of the project's basic health.
- **Why it is needed** — The developer should know if the app stops working after deployment, and the hackathon requires an automation stage.
- **Existing or new** — Existing.
- **It's done when...**
  - A weekly check is set up to test whether the live site and public demo are reachable and whether the project's basic automated checks pass.
  - The result is recorded with the run date and pass or fail status, and a failed run is easy to notice and inspect.
  - A test run confirms the check works and uses fictional data without sending real help requests.
  - The automation runs within the available free plan limits.

**End of phase 4:** Anyone can open the public link and experience the full fictional story without login. The working project, tests, review, README and Codex evidence are ready for the judges.

| Requirement number | Name | Phase | Existing or new | Status |
| --- | --- | --- | --- | --- |
| R26 | Demo page with fictional people | 4 | Existing | Not started |
| R27 | Tests and review | 4 | Existing | Not started |
| R28 | README and screenshots | 4 | Existing | Not started |
| R29 | Codex hackathon stage evidence | 4 | Existing | Not started |
| R30 | Live site on GitHub Pages | 4 | Existing | Early Phase 1 Pages release configured; full demo and successful owner sign-in pending |
| R31 | Automated weekly check | 4 | Existing | Not started |

### Phase 5 — Bonus

#### R32 — AI reads offer text

- **What it does** — Reads pasted offer text and suggests values for the offer form.
- **Why it is needed** — Copying long bank offer conditions into the form manually takes time.
- **Existing or new** — Existing approach (AI-assisted shopping tools already exist).
- **It's done when...**
  - Work starts only after phases 1–4 are complete.
  - A user can paste an example offer and receive suggested structured values, such as bank, discount, maximum limit, minimum spend, expiry and compatibility.
  - Missing or unclear values remain empty or marked as uncertain. The user reviews and confirms the form before saving.
  - All calculations still use the same normal code from R6 and R22.
  - Manual offer entry continues to work, and the solution respects the free-plan and public-repository constraints. If a suitable free option is unavailable, the bonus can be skipped.

**End of phase 5:** The optional offer reader makes data entry easier while leaving the core purchase workflow available to everyone.

| Requirement number | Name | Phase | Existing or new | Status |
| --- | --- | --- | --- | --- |
| R32 | AI reads offer text | 5 | Existing | Not started |

## 8. Rules for levels

1. The card owner chooses visibility for each card (Nobody, Level 1, Level 2 or Level 3). New cards start at Nobody.
2. Level 1 means a direct friend or family member. The result shows their name, for example, “Rahul has an HDFC credit card (Level 1).”
3. Level 2 means a connection of a direct connection. Level 3 means one more connection away. Before acceptance, show only the name of the buyer's direct connection, the matching card information and the level. For example, “Someone in Rahul's circle has an HDFC credit card (Level 2).” Indirect helpers' identities remain hidden until they accept.
4. Before the owner selects level 2 or 3, show “Your name is not shown, but people may guess it is you.”
5. Each person controls one switch, “My friends can reach my circle through me”. If it is off, no help passes through that person as an intermediary.
6. For a result reached through several permitted paths, show the same card once at the nearest permitted level.
7. The buyer's own card must never come back as another person's card, even if the circle contains a loop.
8. Company and family discounts from another user work only at level 1.
9. Removed and blocked connections or withdrawn permissions cannot be used to find help or send a new request through an invalid route.

These rules are tested through R11–R17 and R20.

## 9. Rules for asking

1. The request goes straight to the card owner or the eligible direct discount holder. People in the middle have no action to take.
2. At levels 2 and 3, both participants see each other's names only after the owner says Yes.
3. A request is open for at most 24 hours. If the offer ends sooner, the request expires when that offer ends.
4. If the owner chooses Not now or does not reply before expiry, the buyer sees the same message, “No help found”. The app does not disclose who refused. Don't ask me for this card also closes the request and prevents further requests from that buyer for that card.
5. A Family discount is available only to people marked as Family by the discount holder. Friends discounts are only for people marked as Friend. Only me and Not sure discounts are never shown to other people.
6. If the product or price changes after both people agree, both must accept the updated agreement again before continuing.
7. The owner places the order using their own card. The participants check applicable bank, company and store conditions before the purchase. The buyer receives the additional trust warning for level 2 and level 3 help before sending money outside the app.

### Rules for using two discounts together

| Rule | Requirement |
| --- | --- |
| At most one company or family discount and one card offer per order | R6, R22 |
| Combine the two only if **both** say Yes, can be used together. If either says No or Not sure, they must be calculated individually if eligible. | R6, R22 |
| Both benefits may belong to the buyer, one may belong to the buyer and one to a helper, or both may belong to the same helper. | R6, R22 |
| An order must never require two different helpers. | R22 |
| A helper's company or family discount always follows level 1 and relationship eligibility rules. | R17, R22 |
| The person placing the order must be allowed to use the combination under the offer terms. | R22, R25 |

Phase 1 implements these rules using the buyer's own discounts (R6). Phase 3 includes permitted combinations with a helper (R22), confirmations and agreement (R23).

## 10. Other needs

| Need | Check we can perform | Requirement and phase |
| --- | --- | --- |
| Speed | On a normal connection, find helpers in under 3 seconds in a test with 20 direct connections. Read only the 20 prepared summary records for the circle lookup. Separate permission checks and record maintenance may have additional database costs. | R15, R16 (Phase 2) |
| Privacy | All unauthorized access tests must pass. Inspect Firestore data as the buyer to verify that indirect identities cannot be discovered before acceptance. Test that blocked paths, expired visibility and deleted accounts cannot provide new help. | R9 (Phase 1), R12–R16 (Phase 2), R20 (Phase 3) |
| Phone screens | Test at 360 px, 390 px and desktop widths. All main screens must be readable, usable and free from sideways scrolling. Important buttons must be easy to tap. | R9 (Phase 1), R26–R27 (Phase 4) |
| Simple words | A tester unfamiliar with the project can explain the difference between Pay now, Cashback later and the three circle levels using the interface. Use correct and consistent English, including names such as “Rahul's circle”. | R7, R9 (Phase 1), R16 (Phase 2), R26–R27 (Phase 4) |
| Slow internet | Test on a throttled slow mobile connection and with the network disconnected during a save. Show loading or a clear error, keep unfinished form input where possible, and allow a safe retry without duplicate saves or requests. | R9 (Phase 1), R18 (Phase 3), R27 (Phase 4) |
| Free plan limits | Confirm Firebase is on Spark with no billing card or Cloud Functions. Check expected reads, writes and storage against the free allowances shown by Firebase during planning and testing. A quota failure must show a clear message and leave existing records consistent. | R9 (Phase 1), R15 (Phase 2), R27, R30–R31 (Phase 4) |
| GitHub Pages limits | Build and publish static React files from the public repository. Check the build size and hosting usage against GitHub Pages' published limits, and test the live HTTPS URL, asset loading, direct links and refreshes. The demo and Firebase login must work from the published site. | R30–R31 (Phase 4) |

## 11. Risks

| Risk | How bad it is | What we do about it |
| --- | --- | --- |
| People may guess an indirect helper's name from the card and circle | High | Warn before choosing level 2 or 3, keep new cards private, and show only the permitted circle description until acceptance. |
| Bank, store or company rules may restrict an offer or purchase arrangement | High | Show a bank and eligibility warning. Both participants check the specific terms and proceed only if permitted. The card owner always orders using their own card. See the [bank rules source in the research](research.md#bank-rules-source). |
| A buyer does not pay the helper | High | Both agree on the amount and return rules, and the helper verifies receipt of the agreed external payment before ordering. Savetrio records confirmations only. |
| A helper receives money but does not order or return it | High | Show the indirect-helper warning, record mutual agreements and payment status, and let the user decide whether to proceed. Savetrio holds no money and cannot guarantee that another person will fulfil the agreement. |
| Prepared circle records become old after a card, permission or connection changes | High | Update or invalidate affected records. Recheck permitted routes and offer eligibility before requests and withhold withdrawn information. Test changes and repeated updates. |
| An app exceeds Firebase or hosting free limits | High | Use prepared records, monitor usage, stay on free plans, handle errors and test the expected demo and normal workload. |
| There are very few friends using Savetrio | Medium | Make personal card and discount comparison useful with an empty circle, support invitation links and provide the fictional demo to explain the wider network. |
| Offers expire, the price changes or cashback is rejected | Medium | Show validity and confidence labels, recalculate with the latest entered values and ask both people to agree again when the product or price changes. |
| Time for a solo hackathon project is limited | High | Finish a working version after each phase. Keep the company discounts and three-level circle in the core phases and attempt AI offer reading only after phase 4 is complete. |

## 12. Later

These features are planned for a possible later version, outside version 1.

- EMI (monthly instalments for a purchase).
- Work email verification for employee discounts.
- Full chat between users.
- Automatically collecting prices from shopping websites.
- Calculating the monetary value of reward points.
- Push notifications outside the app.

## 13. Not building

- Holding, transferring or processing money within Savetrio.
- Charging commission on orders or savings.
- Collecting or saving full card numbers, CVVs, expiry dates, PINs or OTPs, or granting another user access to the owner's card.
- Matching buyers with random strangers outside their permitted personal circles.
- Finding help beyond three connection levels.
- Making guaranteed saving promises or using AI to calculate prices.

## 14. Assumptions

- The author name is taken from the repository's Git configuration. The document starts at version 1.0.
- Version 1 focuses on shopping in India and expresses its prices in Indian rupees (₹). Example prices and all demo users are fictional.
- Card visibility choices set the maximum reachable level. Family and friend connections use the same three-level model. A direct connection is created when an invitation is accepted, and each participant chooses their relationship mark.
- Reach-through is off by default. If several valid routes reach a card at the same nearest level, Savetrio chooses one valid route consistently.
- “Company discount” in the combination rules includes the company's employee benefits and eligible family benefits stored under My discounts. The same maximum of one such discount applies to an order.
- Family or Friend eligibility is based on the discount holder's mark for the buyer, subject to the actual company's or brand's terms. A discount marked Not sure is visible only to its owner as a possible saving. It cannot be combined if compatibility is uncertain.
- The app compares the same product across stores using the prices and offer conditions provided by the user. Offer validity and discount calculation follow those conditions, and currency amounts are rounded to two decimal places.
- Cashback belongs to the card owner unless the agreement specifies a different allocation allowed by the relevant terms. An option containing unconfirmed savings is labelled “May work”. Only explicit confirmation by the person checking the offer raises its confidence.
- For Don't ask me for this card, the owner's choice prevents future requests from that particular buyer about that card. It does not change the visibility of their other cards.
- The 24-hour request limit starts when the request is created. If there is no earlier known offer expiry, the 24-hour limit applies. Expired requests are rejected when accessed or acted on, without requiring a paid background service.
- The participants record their payment, order, delivery and refund progress themselves. If an account is deleted, its personal information and access are removed. Another participant may retain their own purchase history without the deleted user's private details.
- The speed goal uses a prepared test circle, a warm signed-in session and a normal connection (at least 10 Mbps with roughly 100 ms or less network latency). Slow connections are tested separately. The prepared-record read target covers the circle lookup only.
- The weekly check will use an available free scheduling mechanism and report the live site's availability and basic test status.
- The exact Firestore record structure, safe update method, permission checks, free-plan usage budget, calculation order for offer-specific conditions and hosting setup will be detailed during planning. They must satisfy the requirements above.

### Coverage check against the project idea

| Feature or commitment from idea.md | Requirement and phase |
| --- | --- |
| Google login and email/password registration, including fictional test accounts | R1–R2 (1) |
| My cards with safe card information | R3 (1) |
| Company and family discounts, caps, dates, eligibility and current employment | R4 (1), R17 (2) |
| Manual purchase entry and offer compatibility | R5–R6 (1), R22 (3) |
| Full price breakdown, cheapest-first results, separate cashback and saving confidence | R6–R7 (1), R16 (2), R19, R22–R23 (3) |
| Mobile-friendly app, simple language, Firebase Spark, privacy and normal code for calculations | R6, R9 (1), R22 (3), R30 (4) |
| Invite, accept, family/friend marking, removal and blocking | R10–R12 (2) |
| Each card's visibility and identity-guessing warning | R13 (2) |
| Reach-through switch, prepared records, three-level discovery and updates after changes | R14–R16 (2) |
| Eligible company and family discount help | R17 (2), R22 (3) |
| Direct Ask, acceptance, refusal, stop asking and private no-help outcomes | R18–R19 (3) |
| Indirect identities hidden before acceptance | R16 (2), R20 (3) |
| In-app notifications, mutual agreement, returns, cashback and tracking | R21–R24 (3) |
| Bank rules, money safety, no custody or commission, owner places order | R25 (3) |
| Fictional public demo without login | R26 (4) |
| Tests, review, README, screenshots, live GitHub Pages site and weekly check | R27–R28, R30–R31 (4) |
| New public repository, solo one-month context and all eight Codex stages with model, reasoning level and reasons | R28–R31 (4), project details and phase gates |
| Optional AI offer reading after core completion | R32 (5) |

The scope exclusions from the idea are covered in sections 12 and 13. The additional account and data deletion requirement is R8 in phase 1. The more specific rules in this document establish the team-of-one project's version 1 scope.
