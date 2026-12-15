# Manan Prajapati · Portfolio

V3 is a static engineering portfolio with four featured projects, interactive architecture and delivery diagrams, and a browser-local terminal. Semantic HTML carries the portfolio content. CSS and vanilla JavaScript enhance it in modern browsers.

[Open the public portfolio](https://manan-2805.github.io/portfolio/)

## Architecture & Tech Stack

Semantic HTML and CSS provide the content and layout. Vanilla JavaScript adds the interactive diagrams, theme controls and local terminal.

## Quick Start / Try the Demo

Use Node.js 22.19 or newer and Python 3.12 or newer. There is no build step.

```sh
npm ci
npm run dev
```

Open [the local portfolio](http://127.0.0.1:4173/portfolio/). The preview serves the same subdirectory layout as GitHub Pages.

## Build & Release

GitHub Pages publishes the static files from the root of `main`. The public project URL and local preview share the same subpath. Stop the development server with Ctrl-C. [Deployment guide](docs/DEPLOYMENT.md)

## Testing & Verification

```sh
npm run check
npx --no-install playwright install --with-deps chromium firefox webkit
npm test
npm run test:a11y
npm run test:lighthouse
```

Set `PORTFOLIO_CAPTURE=1` for full-page and section screenshots. Local reports and images go in the ignored `.verification/` directory.

## Project Structure

| Location | Purpose |
| --- | --- |
| `index.html` | Homepage, featured project copy, skills, contact, static alternatives, and inactive media examples |
| `styles/` | Type, color, layout, glass, component and motion rules |
| `scripts/` | Theme preference, navigation, motion, journey, diagrams, terminal and optional media |
| `scripts/data/` | Source-pinned graph models and DOM accessors for project and skills text |
| `assets/` | Optimized portrait, social card, local fonts, technology SVGs and project illustrations |
| `tests/` | Subpath preview server, structural checks, cross-browser tests and Lighthouse CI |

Update project text in HTML. The terminal reads the same markup. Each graph model records a repository, commit SHA and source paths. Update the relevant model and its HTML outline together.

- [Design system, licensing and motion](docs/DESIGN_SYSTEM.md)
- [Activate approved screenshots, demos or resume](docs/ADDING_PROJECT_MEDIA.md)
- [GitHub Pages deployment](docs/DEPLOYMENT.md)
