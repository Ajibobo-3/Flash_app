# FLASH

**HYPE to anyone, in seconds.**

Send to a name or a payment link, bridge in instantly, and get a "Cash out now" button instead of waiting a day. `$FLASH` is the protocol token.

> **Status: preview.** Balances, contacts and the send ticker are sample data. No real money moves.

## Design

FLASH deliberately looks different from PLEDGE, ARENA and SCOPE: a light paper-and-ink editorial site, flash-yellow highlights, serif italics, and the app built straight into the hero as a full-width "sentence" composer instead of a phone mockup.

## The composer

- **Send**: "Send [25] HYPE to [@ada]". Accepts a FLASH name, a flash.to payment link or a 0x address, and labels which one it detected. Live stopwatch while sending, then a receipt with the time it took.
- **Request**: "Get paid [10] HYPE for [dinner]". Creates a flash.to payment link with a Copy button.
- **Bridge in**: USDC from Ethereum, Arbitrum, Base or Solana, with a three-step progress that lands as HYPE.
- **Cash out**: to bank account, debit card or mobile money. "Now" (seconds, 1% fee, free with $FLASH) or "Standard" (next day, free).

## $FLASH in this preview

- Free instant cash-outs, higher daily limits, a share of network fees

## Run locally

```bash
npm install
npm run dev
```

## Deploy

Import this repo on [Vercel](https://vercel.com/new). Standard Next.js, no settings needed.

## Where the real logic goes

`lib/flash.ts`: `readRecipient()` (name/link/address detection), `makeLink()`, `cashOutFee()`, sample contacts, chains and ticker. Swap in real name resolution, a bridge provider and cash-out partners.
