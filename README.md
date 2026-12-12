# NFL Stadium Map

A US map of all 32 NFL stadiums, shown as team logos, with a conference/division filter,
standings, team details, and an English / Traditional Chinese switch.
Built as a self-contained module so it can be embedded as one tab of another NFL site.

## Use

```bash
npm install
npm run data      # validate data/source and generate src/data/*.generated.*
npm run dev       # http://localhost:3000
npm run build     # static export in out/
```

Embed in another Next.js page:

```tsx
import { NflStadiumMap } from "./shell";
<NflStadiumMap urlPrefix="map-" />
```

URL parameters: `view` (all / afc / nfc / division id), `team` (abbreviation), `lang` (en / zh).
With a prefix they become `map-view`, `map-team`, `map-lang`.

## Checks

```bash
npm run test:static   # TypeScript, project rules, layer rules
npm test              # unit tests (Vitest)
```

## Layers

Imports only go left to right: `shell → flows → features / layout → core → data → shared`.
Features never import each other; the shell composes them.

| Folder | Modules |
|---|---|
| `src/shared` | S1 tokens, S2 ui, S3 storage, S4 device |
| `src/data` | D1 pipeline (`scripts/data`), D2 teams, D3 geo, D4 logos, D5 i18n |
| `src/core` | C1 view, C2 url, C3 visibility, C4 locale |
| `src/features` | F1 filter-bar, F2 stadium-map, F3 standings, F4 team-detail, F5 source-note, F6 language-switch |
| `src/layout` | L1 page-layout, L2 side-panel, L3 bottom-drawer |
| `src/flows` | W1 change filter … W6 change language |
| `src/shell` | A1 `<NflStadiumMap />` |

## Data

2026 regular season through Week 13. Standings: NFL.com (cross-checked with ESPN).
Stadium coordinates: Wikipedia. Logos: ESPN CDN copies stored in `data/source/logos`.
Chinese text lives only in `src/data/i18n/zh-Hant.json`.
