# Bechedaw.com — Client

Frontend for **Bechedaw.com**, Bangladesh's trusted community marketplace for pre-owned products.
Next.js 15 (App Router) + TypeScript + Tailwind CSS + shadcn-style Radix components + Better Auth + TanStack Query + Recharts.

- Client repository: https://github.com/MahmudunNabi-N/bechedew-client-
- Server repository: https://github.com/MahmudunNabi-N/bechedew-server
- Live website URL: _deployed on Vercel — set after deployment (see Deployment below)_

## Features

**Public site** — Home (hero search, featured listings, categories, how-it-works, trust, testimonials, sell CTA), Browse listings (backend search/filters/sort/pagination), Listing detail (gallery, seller card + rating, wishlist, Buy Now), Categories, Category pages, About (incl. Terms), Contact, custom 404 + unauthorized pages.

**Auth** — Register with role selection (buyer/seller), Zod password rules (min 6, upper+lower), Better Auth email/password, JWT refresh + Bearer API client, persistent sessions across refresh, Google OAuth appears when server credentials are configured.

**User dashboard** — Overview stats, orders (pay unpaid, track, confirm delivery, review, receipt download, refund request), wishlist, reviews, become-seller, notifications, profile.

**Seller dashboard** (approved only; pending see application status) — Aggregation analytics + revenue chart, listing CRUD with moderation states, sales fulfilment (ship/deliver), purchases, business profile.

**Admin dashboard** — Aggregation charts (trends, status pie, revenue, categories, approval trends), user management (search/detail/ban/promote), seller application review + suspend, listing moderation + featuring, category CRUD, order oversight + refunds, transactions, review moderation. Destructive actions use confirmation dialogs.

**AI assistant** — Floating chat that searches live listings via the backend (Gemini-grounded), product cards inside chat, suggestion chips, loading/error states.

Design: warm cream surfaces, deep forest-green primary, lime accents, Fraunces display + Inter, equal-height cards, skeletons/empty/error states, fully responsive.

## Tech stack & packages

Next.js 15, React 19, TypeScript, Tailwind CSS 3, Radix UI (dialogs, dropdown, avatar, alert-dialog), lucide-react, framer-motion, better-auth (client), @tanstack/react-query, react-hook-form + zod, recharts, sonner, sharp (image optimization).

## Quick start

```bash
npm install
cp .env.example .env.local
npm run dev        # http://localhost:3000
```

Client env (public only — never secrets):

| Variable | Example |
|---|---|
| `NEXT_PUBLIC_API_URL` | `http://localhost:5000` |
| `NEXT_PUBLIC_BETTER_AUTH_URL` | `http://localhost:5000` |

Start the server first (`bechedaw-server` repo: `npm run seed && npm run dev`), then login with the seeded accounts below.

## Test accounts (seeded by server)

| Role | Email | Password |
|---|---|---|
| Admin | `admin@bechedaw.com` (or your `ADMIN_EMAIL`) | `Admin123!` (or your `ADMIN_PASSWORD`) |
| Seller | `seller@bechedaw.com` | `Seller123!` |
| Buyer | `buyer@bechedaw.com` | `Buyer123!` |

Payment testing: payments run through **Stripe-hosted Checkout** (test card `4242 4242 4242 4242` when the server has `sk_test_...` keys; orders confirm only after the server verifies Stripe's webhook — see the server README for Stripe CLI webhook setup). No publishable key is needed in the browser. AI assistant: works without a Gemini key (grounded DB search); add `GEMINI_API_KEY` on the server for full Gemini replies.

## Route map

Public: `/`, `/listings`, `/listings/[id]`, `/categories`, `/categories/[id]`, `/about`, `/contact`, `/login`, `/register`, `/become-seller`, `/checkout`, `/checkout/success`, `/checkout/failed`, `/unauthorized`, 404.

Dashboards: `/dashboard/user/*`, `/dashboard/seller/*`, `/dashboard/admin/*` (protected layouts, role redirects, refresh-safe).

## Scripts

- `npm run dev` / `npm run build` / `npm run start`
- `npm run lint`
- `npm run typecheck`

## Deployment (Vercel)

1. Import the client repo in Vercel (framework: Next.js, Node ≥ 20).
2. Set `NEXT_PUBLIC_API_URL` + `NEXT_PUBLIC_BETTER_AUTH_URL` to the deployed server URL.
3. Deploy; then set the server's `CLIENT_URL` to the Vercel domain and redeploy the server so CORS + payment redirects match.
4. Verify: landing page, login persistence after refresh on nested routes, role dashboards, payment callbacks, AI chat.
