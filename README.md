# Product Registry

A React product catalog with search, category navigation, and product detail modals. Product data lives in `src/data/products.js` — edit that file to update the catalog.

## Requirements

- Node.js 18+
- npm 9+

## Setup

```bash
npm install
```

## Commands

| Command | Description |
|---|---|
| `npm run dev` | Start development server at `http://localhost:5173` |
| `npm run build` | Build for production (output to `dist/`) |
| `npm run preview` | Preview the production build locally |

## Development

```bash
npm install
npm run dev
```

## Production build

```bash
npm run build
npm run preview
```

## Project structure

```
src/
├── data/
│   └── products.js       # Static product catalog — edit here
├── components/
│   ├── Header.jsx         # Search bar and branding
│   ├── NavBar.jsx         # Category navigation
│   ├── ProductGrid.jsx    # Product card grid
│   └── ProductModal.jsx   # Product detail modal
└── utils/
    └── excelParser.js     # Excel/CSV parser (retained for future use)
```
