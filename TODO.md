# Task: Unify Company & Driver Dashboards with Admin Cyberpunk Design

## Plan
- [ ] Step 1: Rewrite `client/src/components/company/Dashboard.js` — full cyberpunk black theme
- [ ] Step 2: Rewrite `client/src/components/driver/Dashboard.js` — full cyberpunk black theme
- [ ] Step 3: Delete `client/src/components/company/Dashboard.jsx` (consolidated into .js)
- [ ] Step 4: Delete `client/src/components/driver/Dashboard.jsx` (consolidated into .js)
- [ ] Step 5: Update `client/src/App.js` — restructure company/driver route wrappers for dark layout
- [ ] Step 6: Test & verify both dashboards render correctly

## Design Reference
- Admin Dashboard (`client/src/components/admin/Dashboard.js`) is the source of truth
- Key effects: matrix rain canvas, scanlines overlay, glitch header, 3D tilt cards, neon glows
- Theme hook: `useCyberpunkTheme()` from `../../context/ThemeContext`
- Global CSS utilities in `index.css`: `.cyber-card`, `.cyber-panel`, `.cyber-btn`, `.cyber-table`, etc.

