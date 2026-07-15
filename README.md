# Ecom Experts Task — Security System Builder

Data-driven React + TypeScript implementation of a two-column security-system
configurator: a 4-step accordion builder on the left, a live review panel on
the right.

## Stack

- React + TypeScript + Vite
- No UI framework — custom CSS, 2 responsive tiers (desktop/tablet split, mobile stacked)

## Data model

Everything renders from [`src/data/products.json`](src/data/products.json)
(shape defined in [`src/data/types.ts`](src/data/types.ts)). No per-product
markup — add/edit a product by editing the JSON.

## State

[`src/context/StoreContext.tsx`](src/context/StoreContext.tsx) is the single
source of truth: quantities are keyed by `productId` or `productId:variantId`,
so a product card's stepper and its review-panel line always read/write the
same value — no manual sync code.

## Run locally

```bash
npm install
npm run dev
```
