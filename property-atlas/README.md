# Property Atlas — USA & Alaska Real Estate Marketplace

An open-signup real estate platform for the US and Alaska: buy, rent, list a property yourself,
estimate a mortgage payment, and read market news. Built with React 19, TypeScript, Vite, Tailwind
CSS and Supabase (Postgres + auth).

## Run

```bash
npm install
cp .env.example .env     # then fill in your Supabase project values
npm run dev               # development
npm run build              # production -> dist/
npm run preview            # serve production build
```

## Connecting Supabase

Signup, login, "List Your Property" and "My Listings" all need a Supabase project. Without one,
the site still runs with the seed listings — those pages just show a setup message instead of
crashing.

1. Create a free project at [supabase.com](https://supabase.com).
2. In the Supabase dashboard: **SQL Editor > New query**, paste the contents of
   `supabase/schema.sql`, and run it. This creates the `profiles` and `listings` tables with the
   row-level security policies needed for open signup (anyone can read listings; only the owner
   can edit or delete their own).
3. In **Settings > API**, copy the Project URL and the `anon` public key into `.env`
   (see `.env.example`).
4. Restart `npm run dev`. Sign-up, sign-in, and property submission will now hit your real database.

By default Supabase requires email confirmation before first sign-in — turn this off in
**Authentication > Providers > Email** if you want instant access during testing.

## Structure

| Route | What it is |
|---|---|
| `#/` | Home — hero, market ticker, featured listings, local agents |
| `#/listings` | Searchable/filterable listings (state, property type, rent/sale, price) + live map |
| `#/listing/:id` | Listing detail — gallery, specs, amenities, financing, contact form |
| `#/mortgage-calculator` | Monthly payment estimator (principal, interest, tax, insurance) |
| `#/market-news` | Curated market news & insights |
| `#/list-property` | Open signup flow — any signed-in user can publish a listing |
| `#/my-listings` | A user's own submitted listings, with delete |
| `#/sign-up`, `#/sign-in` | Supabase email/password auth |
| `#/advisors` | Agent profiles with contact links |
| `#/admin` | Admin suite — portfolio stats, revenue/traffic charts, activity feed (demo data) |
| `#/admin/listings` | Admin inventory table for the seed/demo listings |
| `#/admin/leads` | Inquiry pipeline for the demo listings |
| `#/admin/analytics` | Charts over the demo portfolio |

## Data layer

Two sources of listings are merged on the storefront:

- **Seed/demo listings** (`src/data/estate.ts`) — bundled example data, editable from the admin
  suite, stored in `localStorage` (`src/store/EstateStore.tsx`). This is what the admin pages
  manage.
- **User-submitted listings** (`src/lib/listings.ts`) — real rows in the Supabase `listings` table,
  created through `#/list-property` after a user signs up. These are visible to everyone and only
  editable/deletable by their owner (enforced by RLS, not just the UI).

Swap or extend either layer without touching page components: `EstateStore` exposes `listings`,
and `src/lib/listings.ts` has typed `fetchUserListings`, `fetchMyListings`, `createListing`,
`deleteMyListing` functions.

## What to build next

The news feed in `src/data/estate.ts` (`MARKET_NEWS`) is static placeholder content — swap it for
a real news API or RSS source when you're ready. The mortgage calculator is a client-side estimate
only; no backend needed there.

## Notes

- PWA: installable (manifest + service worker, network-first for HTML, cache-first for static assets).
- Photography via verified Unsplash CDN URLs for seed listings; user-submitted listings use
  whatever photo URLs the lister provides — add real image upload (e.g. Supabase Storage) before
  going to production.
- Routing uses hash history so every route is reachable from a static host (Vercel, Netlify, GitHub Pages).
