# Payment provider comparison for the marketplace (decision D5)

Written 2026-11-28 from web searches the same day. Fees and country support change; every row says what was seen and what was not. Check the provider's own current pages before deciding, and ask a lawyer or accountant about the payout model.

## What the marketplace needs from a provider

The Payment Service (`backend/payment-service`) talks to the provider through one small neutral adapter (`src/ports.mjs`): create a **hosted payment page** for an amount, look a payment up by our reference, refund, and receive a **signed confirmation** (HMAC with `PAYMENT_SIGNING_SECRET`). Card numbers never touch the marketplace. Choosing a provider means writing one adapter and storing two secrets (API key and signing secret); the rest of the marketplace does not change.

Not built yet, and needed for a real marketplace: **splitting each payment between the seller and the marketplace's commission**, and **onboarding sellers** with identity checks (KYC). Today the settlement service only computes commissions and payout statements.

The marketplace has **one currency** (decision D4, set to EUR in dev). A global audience is possible with one base currency if the provider shows local currencies at checkout and converts; real multi-currency pricing and payouts would be a separate piece of work.

## How sellers get their money

| Model | How it works | Good | Watch out |
|---|---|---|---|
| Provider splits the payment (marketplace product) | The provider sends the seller's share to the seller and your commission to you; it checks each seller's identity | The right model for a marketplace; the provider carries much of the regulatory load | Sellers must pass the provider's onboarding; needs the provider's marketplace product to be available in your country |
| You collect, then pay sellers | All money lands in your account and you pay sellers yourself | Simplest to start | Holding other people's money can be a regulated activity (payment institution or money transmission rules) in many countries. Get legal advice before using it with real money |

## Candidates

| Provider and product | Fits | What was seen | Not confirmed |
|---|---|---|---|
| **Stripe Connect** | Global marketplaces, best documented | Destination charges with an application fee (your commission) on a Checkout Session; pricing in the US page: "you handle pricing" 2 USD per monthly active account, payouts 0.25% + 25 cents, cross-border payouts 0.25%. **India: Stripe accounts are invite-only, and Stripe generally does not transfer money from non-Indian platforms to Indian Stripe accounts.** | Whether your country is supported; how to create test connected accounts |
| **Adyen for Platforms** | Larger, global marketplaces | Splits a payment between users, holds funds until payout, hosted onboarding with automated KYC | Pricing and any minimum (not found: ask sales); country availability |
| **PayPal Commerce Platform** | Global, buyers who already use PayPal | Designed for fee splitting and single payouts to sellers; sellers need a PayPal account (or use Checkout); reports 200+ markets | Fees and seller onboarding costs; conflicting figures on currencies |
| **Mollie Connect** | Europe only | Split payments (upfront or delayed routing); the marketplace is liable towards Mollie for fees and consequences | Mollie's own country list: a third party says only companies registered in the EEA, UK and Switzerland |
| **Razorpay Route** | India only | Splits incoming funds among linked accounts (sellers); example fee in its docs: 2% payment plan plus 0.25% transfer fee | International payments and foreign currencies; current rates |

## What decides it

1. **Where the business that owns the marketplace is registered.** Stripe, Mollie and Razorpay Route all depend on it. This is the first thing to settle.
2. **Whether sellers are individuals or companies,** and in which countries. Provider onboarding rules differ.
3. **Whether you want a global audience now** (then a base currency plus local-currency display at checkout) or one country first.

## Suggested next step

For the first launch in **test mode only**: pick one provider whose marketplace product is available where the business is registered, create a test account, and put its **test** API key and signing secret into Secret Manager (`mkt-dev-payment-service-payment-provider-api-key`, `mkt-dev-payment-service-payment-signing-secret`). Then the adapter and the split-payment flow can be built and tried end to end with fake cards before any legal or verification work for live payments.


## Decision (2026-11-28): Razorpay, with Route for seller payouts

Chosen by the owner, who is in Pune, India. Razorpay is the provider for D5; the marketplace currency becomes **INR** (decision D4 changes from EUR; amounts are already in minor units, which are paise).

### What this means for the build (not started)

1. **Currency:** switch the marketplace currency from EUR to INR (`MARKETPLACE_CURRENCY` of the services, the frontend `currency`, the dev sample prices which are in euro cents today).
2. **Adapter:** the Payment Service speaks a neutral contract. Razorpay's hosted payment page is the Payment Link (or Standard Checkout if a modal is acceptable); the adapter creates it for our reference, reads it back by reference, and refunds. Razorpay signs its webhooks with HMAC-SHA256 of the raw body (header `X-Razorpay-Signature`), which matches how `PAYMENT_SIGNING_SECRET` is already used, but its payload differs from our neutral confirmation, so a small translation step is needed (to be checked against Razorpay's current docs when building).
3. **Seller payouts with Route:** each seller becomes a Route *linked account* (needs the seller's business or personal details and bank account, verified by Razorpay), and each payment is split with a transfer to the seller after our commission. This needs a seller onboarding step in the console and storing the linked account id per seller. Not available in the marketplace today.
4. **Global customers:** Razorpay's availability for international cards and currencies is not confirmed here; the first version is INR only. Check Razorpay's international payments product before promising foreign buyers.

### What the owner does

- Create a Razorpay account and use **Test mode**; generate the Test **Key Id** and **Key Secret**; find out whether Route must be activated for the account (it can need a request to Razorpay).
- Put the secrets in Secret Manager yourself (do not paste them in a chat): the Key Id and Key Secret for the provider API key (the format to store is decided with the adapter), and a webhook secret you choose for `mkt-dev-payment-service-payment-signing-secret`.
- Later, for going live: Razorpay business verification (KYC) and activation of live mode and Route.

## Sources

- Stripe Connect pricing: https://stripe.com/connect/pricing
- Stripe India for marketplaces: https://support.stripe.com/questions/stripe-india-support-for-marketplaces
- Stripe accounts invite-only in India: https://support.stripe.com/questions/stripe-accounts-are-invite-only-in-india
- Stripe destination charges: https://docs.stripe.com/connect/destination-charges
- Adyen for Platforms: https://docs.adyen.com/marketplaces
- PayPal Commerce Platform onboarding: https://developer.paypal.com/platforms/seller-onboarding/
- Mollie Connect: https://docs.mollie.com/docs/connect-overview
- Razorpay Route: https://razorpay.com/docs/payments/route/
