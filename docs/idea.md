# Savetrio — Project Idea

## Hackathon context

Savetrio is a new web app for the **Build with Codex** hackathon by GeeksforGeeks and OpenAI. The project will be built by one person in one month, with a public GitHub repository.

The submission needs to demonstrate all eight stages of development using Codex.

1. Understand
2. Plan
3. Build
4. Test
5. Review
6. Document
7. Ship
8. Automate

For each stage, record the Codex model and reasoning level actually used, why they were chosen, and the work completed during that stage.

## The problem

When buying an expensive product, such as an iPhone, I often check Amazon, Flipkart and other stores one by one. Prices and bank offers differ between stores. The best offer is often available on a card I do not own.

I then ask in office and family groups whether anyone has the right card. Some people miss the message. Others may have the card but never reply. I may also discover that a friend could have helped me with an employee discount after I have already bought the product.

People miss out on savings because it takes time to compare offers, understand eligibility and find someone who can help.

## The solution

Savetrio helps a shopper find the lowest possible effective price from the store prices and offers they enter. It checks three ways to save together.

1. The shopper's own credit and debit cards.
2. Company and family discounts that the shopper is eligible to use.
3. Help from people the shopper can reach through friends or family, up to three levels away.

The name Savetrio combines *save* and *trio*. It represents three ways to save and three levels of help.

The main feature is finding help through a network of people the shopper knows. If the shopper lacks an eligible card, Savetrio can show a possible helper, the circle through which they can be reached and their level. Company discounts are also a core part of version 1.

## The circle and its three levels

| Level | Relationship | What the shopper sees before acceptance |
| --- | --- | --- |
| Level 1 | A direct friend or family member | The person's name. |
| Level 2 | A connection of a direct friend or family member | Someone in Rahul's circle has an HDFC card (Level 2). |
| Level 3 | A connection one step further away | Someone in Rahul's circle has an HDFC card (Level 3). |

At levels 2 and 3, the buyer and the card owner can see each other's names only after the card owner accepts the request. A card owner decides how far each card can be discovered. Intermediaries decide whether their friends can reach their circles through them.

People may be able to guess someone's identity from the circle and the card type. Explain this possibility clearly before a card owner chooses level 2 or level 3 visibility.

## Example purchase

All people and offers in this example are fictional.

1. A shopper wants an iPhone listed at ₹70,000. A store offers an instant ₹4,000 discount on an eligible HDFC card. Assume delivery is free and the offer conditions are satisfied.
2. Neither the shopper nor their friend Rahul has that card.
3. Savetrio finds a possible helper and displays "Someone in Rahul's circle has an HDFC card (Level 2)."
4. The shopper selects **Ask**. The request goes directly to the eligible card owner, who sees a message such as "Someone from Rahul's circle wants to buy an iPhone. Your HDFC card could save them about ₹4,000."
5. The owner, Amit, accepts. The two people can now see each other's names.
6. Both agree on the price, cashback and return/refund terms. They check the applicable bank and offer rules before proceeding. The shopper sees a clear warning about sending money to someone they do not know closely.
7. If the purchase is permitted and both agree to proceed, the shopper sends ₹66,000 to Amit outside the app. Amit places the order himself using his own card.
8. In this example, the possible saving is ₹4,000. The final price depends on the offer still applying at checkout.

## Fast search using prepared records

Searching through every person's friends at purchase time can involve many database reads. With 20 connections per person, a naive search that visits every branch across three levels could examine up to 20 + 400 + 8,000 = 8,420 entries. The actual number of distinct people may be smaller because circles can overlap.

Savetrio must keep a prepared summary record for each direct connection. Each record describes the cards and eligible discounts that can be reached through that person, the level at which help is available, and the information needed to send an allowed request while protecting identities.

For example, if the shopper has 20 direct connections, the goal is to read their 20 prepared records to find possible help. The purchase search should avoid walking the entire network every time. The 20-read target applies to this circle lookup. Offer calculation, permission checks and maintenance of those records may have separate costs.

Update the prepared records when connections, blocks, cards, privacy settings, discount eligibility or reach-through permissions change. Removed or blocked connections and withdrawn visibility must stop providing access. The exact update and permission-checking design will be worked out during planning within the Firebase Spark plan constraints.

## Version 1 features

### 1. Sign in and registration

- Sign in with Google.
- Register with a name, email address and password, and sign in using email and password.
- Email registration also makes it possible to create multiple fictional test users for the three-level circle.
- Firebase Authentication handles passwords. User passwords and other credentials must never be stored in the repository.

### 2. My cards

- Add the bank name, card name and card type (credit or debit).
- Each card has its own visibility setting as described below.
- Never collect card numbers, CVVs, expiry dates, PINs or OTPs.

### 3. My company and family discounts

- Record the brand, discount amount or percentage, maximum discount limit and last valid date.
- Record who can use the discount (only me, family, friends or not sure).
- For employee discounts, record whether the person still works for the company (yes or no).
- Use the eligibility rules when comparing a user's own discounts and any eligible help involving another person's discount.

### 4. My circle

- Add connections through an invite link.
- Mark a connection as a friend or family member.
- Allow users to remove or block anyone.

### 5. Card visibility

Give each card one of four visibility settings.

- Nobody (the default for a newly added card).
- Up to level 1.
- Up to level 2.
- Up to level 3.

An owner can change this setting for each card. Explain the identity-guessing risk when selecting level 2 or 3.

### 6. Circle reach-through permission

Provide a switch labelled "My friends can reach my circle through me." Each person can turn it on or off. A route through the network is allowed only when the relevant intermediaries allow reach-through and the owner's visibility permits that level.

### 7. New purchase

- Enter the product and the stores where it is available.
- Enter each store's product price, delivery charge and offers manually.
- Include card offers and other applicable discounts or cashback, along with their conditions.
- For each offer, record whether it can be combined with another offer (yes, no or not sure).

### 8. Results

- Compare all entered stores and sort their purchase options from cheapest to most expensive by estimated effective price.
- Consider the shopper's own cards, eligible company and family discounts, and help from the circle at levels 1 to 3.
- Calculate combinations such as an employee discount plus a bank offer when the conditions permit both.
- Show the full calculation, including price, delivery charges, instant discounts, the amount to pay now, cashback expected later and the resulting effective cost. Only include cashback that the buyer is eligible to receive under the agreed terms in the buyer's effective cost.
- Show who may be able to help and at which level, respecting identity and visibility rules.
- Show how certain each saving is using the labels "May work", "Card owner checked" and "Seen at checkout".
- A potential saving is an estimate based on the information entered and the offer conditions.
- Use normal deterministic code for all price calculations.

### 9. Ask for help

- Send a request directly to the person who owns the relevant card or can provide eligible discount help.
- Include enough purchase and offer information for the helper to decide.
- The card owner can respond with "Yes", "Not now" or "Don't ask me for this card".
- Reveal the identities of level 2 and level 3 participants only after acceptance.
- Respect requests to stop asking. Keep declined helpers' identities private. If no help is available, display "No help found".

### 10. Agreement

Before ordering, both people must accept the same agreement covering the purchase price and amount to be paid, who receives cashback, and what happens in case of cancellation, product return or refund. The card owner places the order using their own card. Any money transfer happens outside Savetrio.

### 11. Simple tracking

Track the progress of an agreed purchase using the following statuses.

- Money sent
- Ordered
- Delivered
- Finished
- Cancelled
- Refund

### 12. Notifications

Provide small in-app notifications for relevant events, such as help requests, responses, agreements and tracking updates.

### 13. Public demo page

Provide a demo with fictional people, cards, discounts and offers. Judges can explore the complete purchase and help-request story without signing in or sending real money.

## What makes Savetrio different

Several existing products already offer price comparison, price history, coupons, shopping cashback, personal card recommendations, matching with a cardholder, card-offer discovery through friends, combined savings calculations or card sharing without revealing card details.

Savetrio's intended differentiators are the combination of the following features. These are based on the competitor pages reviewed so far, and the research is documented in [research.md](research.md).

- Help through a known network of connections up to three levels away.
- Level 2 and level 3 identities kept private until the helper accepts.
- Per-card visibility limits controlled by the owner and reach-through permissions controlled by intermediaries.
- Company and family discounts evaluated alongside card offers, with explicit eligibility for each discount.
- One result showing estimated cost, who can help and their level in the circle.
- A mutual agreement about money, returns and cashback before an order is placed.
- Private declines, with "No help found" when no eligible helper is available.
- Saving confidence labels and a transparent calculation separating what to pay now from cashback expected later.

The combination is the project’s focus. Competitor research must be kept accurate when describing the project's originality.

## Development phases

Each phase should end with a working version.

| Phase | Goal | Features |
| --- | --- | --- |
| 1 | Works independently | Login, my cards, my discounts and price calculation. |
| 2 | My circle and three levels | Invite people, maintain prepared records, and find help with privacy controls. |
| 3 | Ask and agree | Send help requests, agree on purchase terms and track the purchase. |
| 4 | Ready for judges | Public demo page, tests, review, README, live site and an automated weekly check. |
| 5 | Bonus | AI reads offer text to help enter structured offer information, if all essential phases are complete. |

## Scope decisions

The original idea has been reduced to fit a solo one-month project. Version 1 includes both company discounts and friend-of-friend discovery. Both are essential to Savetrio's value.

The following features are outside version 1's scope.

- EMI (equated monthly instalments).
- Full chat between users.
- Work email verification.
- Automatically fetching prices from shopping websites.
- Searching beyond three levels.

AI offer-text reading is an optional bonus after the core app is finished. Price calculations always use normal code.

## Safety, privacy and trust rules

- Savetrio never accepts, transfers or holds money, and charges no commission.
- The card owner always orders using their own card. Never give another person access to the card or its credentials.
- Never promise a guaranteed saving. Offers and eligibility can change.
- Display a clear warning before the shopper sends money to a level 2 or level 3 helper, explaining the trust and refund risks of paying someone they may not know personally.
- Display a bank and offer terms warning before anyone proceeds with help using another person's card. Users must check the relevant bank and merchant rules and only proceed when the purchase is permitted. The [SBI Cardholder Agreement](https://www.sbicard.com/en/cardholder-agreement.page) restricts card use to personal or genuine business expenses and prohibits letting another person use the card. The owner placing the order does not by itself establish that a purchase arrangement is allowed.
- Respect the company or family discount's eligibility and terms.
- Keep indirect helpers' identities and their decisions private until they accept. Enforce access restrictions in the data layer as well as in the interface.
- All calculations are performed by normal code. AI may help read offer text only in the bonus phase.
- Keep office code, real customer data, passwords and secret keys out of the public repository. All demo people and data must be fictional.

## Technology

- React with TypeScript, Vite and Tailwind CSS.
- A public GitHub repository and free hosting on GitHub Pages.
- Firebase on the free Spark plan for Google sign-in, email/password authentication and the Cloud Firestore database.
- The project must avoid Cloud Functions and must work without a paid Firebase plan or a billing card.
- The web app must work very well on phones.

## Assumptions

- Version 1 is aimed at Indian shoppers and uses Indian rupees (₹).
- The same three connection levels apply to family members and friends. Circle reach-through starts off until the user enables it.
- If several permitted paths lead to the same helper, use the shortest permitted path and avoid duplicate results and requests.
- A discount marked "Not sure", a combination with uncertain compatibility or an unconfirmed card offer can be shown as a potential saving with the "May work" label. Eligibility and compatibility must be checked before treating it as confirmed. Expired or ineligible discounts are excluded.
- For a company or family discount belonging to a helper, interpret family and friend eligibility relative to the discount holder and ask the holder to confirm the applicable terms.
- The agreement and tracking statuses record the participants' own confirmations. Any real payment, order, return or refund takes place outside Savetrio.
- The weekly automated check in phase 4 is intended to verify that the live app remains available and its basic checks pass. The exact automation will be decided during the planning stage.
