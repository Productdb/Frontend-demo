# ProductDB Dashboard (MVP UI)

Next.js (App Router) dashboard UI inspired by Tairo-like layout (without copying template code) and an Akeneo-like Product Grid UX.

## Run

```bash
npm install
npm run dev
```

Open: http://localhost:3000

## Notes
- Branding logos are in `public/brand/` (provided).
- Primary theme is blue via CSS variables in `app/globals.css`.
- No real authentication yet: `/login` is demo.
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
