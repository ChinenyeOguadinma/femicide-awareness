# Dataphyte — "No reason is reason enough." (Upload Bundle)

This bundle contains a complete, self-contained front-end structure ready for web hosting or CMS upload:

- `index.html` — Semantic layout, hero KPIs, scrollytelling container, relationship bars, WhatsApp verification case study, age & harm explorer, Leaflet map + state explorer, vignettes, VAPP & baseline accordions, and helpline notes.
- `styles.css` — Cleaned, consolidated stylesheet with single `:root` brand/editorial tokens and responsive grid/card rules.
- `js/app.js` — D3 dot-matrix scrollytelling logic, Leaflet interactive state map, harm selector chips, age/relationship bars, WhatsApp thread renderer, and accordions.
- `data/femicide_records_sample.json` — Sample dataset matching the app schema (marked as draft/placeholder; swap in your verified Dataphyte dataset before publishing).

## Pre-Publish Checklist
1. Replace placeholder counts and text in `data/femicide_records_sample.json` with verified Dataphyte figures (after deduplication and classification review).
2. Confirm exact Dataphyte brand colors (`--accent`, `--accent-2`, `--bg`, `--ink`) and font pairings in `styles.css`.
3. Verify state-by-state VAPP / domestic violence law adoption status and confirm all crisis helpline numbers are active.
4. Upload all files while preserving the `js/` and `data/` subfolders, and serve over HTTP/HTTPS so `fetch('./data/femicide_records_sample.json')` succeeds.
