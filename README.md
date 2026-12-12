# The New Year Tree 2027

Static site (Vercel) + Supabase (database, photo storage, `reserve` function).

- `index.html`, `app.js`: the site. `i18n.js`: 11 languages. `spots.js`: brand ornament positions on `tree.jpg`.
- `config.js`: prices and support links (fill `PAY.tile / ornament / star`).
- `api/geo.js`: Vercel function that returns the visitor's country and time zone from their IP.
- Tiles: 96 x 128 = 12,288. Sealed at Jan 1 2027 12:00 UTC (midnight in UTC-12).

Approving a payment: Supabase > Table editor > `tiles` (or `spots`), find the row by its code (TREE-XXXXXX, the buyer writes it in the order note), set `status` to `paid`.
