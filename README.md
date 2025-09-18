# Fraction Compare • UTW (MVP)

- PWA: Works offline after first load
- Thai/English toggle
- Modules: same denominator, same numerator, general (positives), mixed numbers, signed, sort
- Number line visualization (Canvas), drag-sort, basic explanations
- Local progress saved in `localStorage`

## Run locally
1) Use a static server (service workers need http/https). Examples:
   - Python: `python3 -m http.server 8080`
   - Node: `npx serve .`
2) Open http://localhost:8080

## Deploy (Firebase Hosting quick)
```
firebase init hosting
firebase deploy
```

## Files
- `/index.html`, `/styles.css`
- `/src/app.js`, `/src/fractions.js`
- `/manifest.json`, `/sw.js`

## Notes
- This MVP aligns with your spec and is ready for content expansion across M0–M10.
- Add teacher dashboard, analytics, and backend per your preferred stack (Firebase/Supabase).
- Built: 2025-09-17T23:47:27.438075Z
