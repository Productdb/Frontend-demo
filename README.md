# ProductDB Dashboard (MVP UI)

Next.js (App Router) dashboard UI inspired by Tairo-like layout (without copying template code) and an Akeneo-like Product Grid UX.

## Run

```bash
npm install
cp .env.example .env.local   # OSPI_API_URL: the OSPI API (public surface)
npm run dev
```

Open: http://localhost:3000 and sign in with an OSPI account.

## How it talks to OSPI

ProductDB is a thin layer on top of the OSPI API (`BrickeVD/ospi-rust`). The browser never calls
OSPI directly: server components and server actions do, with the signed-in person's token.

- `lib/ospi/client.ts`: one typed call to OSPI (errors become `OspiError`, optional `Idempotency-Key`).
- `lib/ospi/server.ts`: `ospi()` for server code: reads the token from the cookie, sends you to `/login` on 401.
- `lib/ospi/session.ts`: the session lives in httpOnly cookies (`pdb_at`, `pdb_rt`, `pdb_exp`).
- `proxy.ts`: guards app pages and refreshes the access token before it expires. OSPI refresh
  tokens work once, so parallel requests share one refresh (per server process).
- `app/actions/session.ts`: sign-in (with two-step sign-in), sign-out, switching company.

Tenancy is OSPI's: a person belongs to one or more companies, the topbar switcher calls
`/auth/switch-company`, and OSPI's row level security keeps companies apart.

Wired to OSPI:
- phase 1: login + MFA, logout, company switcher, products list (search, status, paging,
  completeness), product detail (attributes, variants, documents, edit name/description), new product;
- phase 2: developers (API keys, webhooks), partners (connections, requests, invitations),
  action inbox (notifications, data proposals), documents (list, upload, download, remove),
  quality center (completeness of the newest 100 products);
- phase 3: dashboard (real counts, recent products and activity), compliance & DPP (passport status,
  completeness and DPP obligation for the newest 100 products; create and publish passports), audit
  (OSPI events feed of the last 30 days, own sessions), settings (company profile, company codes,
  users and roles, require two-step sign-in).

- product page (every tab): attributes from the product's OSPI category (`/taxonomy/templates/{code}`),
  editable in place; Compliance & DPP (create the passport, fill the profile's fields, publish);
  certificates (documents + the passport's certificates), variants with batches and serials,
  distribution (offers, active partners) and audit (product versions, status history). After
  registering, a product opens on its attributes with the next steps listed.
- creating from the product page: variants (with the product's variant axes), batches (after
  publishing the current definition as a revision), serial numbers (count or own numbers, up to
  1000) and offers (with withdraw). Bulk volumes still belong in the API.
- prices (ADR-R350 in OSPI): on the product's Distribution tab the brand, the sales markets (countries per
  continent, opened per continent) and the recommended retail price per country; offers carry a base price
  and a price for non-customers. `/pricing` (Prijzen): your suppliers' prices for you with RRP and margin,
  your own offers (base and non-customer price), price rules per customer / customer type / everyone for a
  product group, brand, product or combination, and a check of what one customer pays.
- phones: the sidebar is a drawer behind the menu button; product tabs scroll in one row.

All screens of the company app now use OSPI. Sign-ins, user changes and API-key actions do not
produce OSPI events yet, so the audit page cannot show them.
Sections that need a permission the person lacks say so instead of failing (403).

## Notes
- Branding logos are in `public/brand/` (provided).
- Primary theme is blue via CSS variables in `app/globals.css`.
- `/admin` still uses the demo cookie guard (`pdb_admin=1`); platform administration lives in the OSPI admin portal.
- Stock/commerce is intentionally excluded (post-MVP).

## Main pages
- `/dashboard`
- `/inbox`
- `/products` and `/products/[id]`
- `/quality`
- `/compliance`
- `/partners` and `/partners/[id]`
- `/documents`
- `/developers`
- `/audit`
- `/settings`
