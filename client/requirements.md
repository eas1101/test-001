## Packages
recharts | For data visualization (radar charts, bar charts)
framer-motion | For futuristic animations and page transitions
clsx | For conditional class names
tailwind-merge | For merging Tailwind classes safely
date-fns | For date formatting

## Notes
Tailwind Config - extend fontFamily:
fontFamily: {
  display: ["var(--font-display)"],
  body: ["var(--font-body)"],
  mono: ["var(--font-mono)"],
}

Integration:
The app uses a hybrid storage approach. It defaults to LocalStorage for GitHub Pages compatibility (static deployment).
It includes a StorageService abstraction that can sync with Google Sheets via Apps Script if configured.
Routing uses HashRouter (via useHashLocation) to support GitHub Pages.
