# Manan Prajapati · Portfolio

V3 is a static engineering portfolio with four featured projects, interactive architecture and delivery diagrams, and a browser-local terminal. Semantic HTML carries the portfolio content. CSS and vanilla JavaScript enhance it in modern browsers.

## Local development

Use Node.js 22.19 or newer and Python 3.12 or newer. There is no build step.

```sh
npm ci
npm run dev
```

Open [the local portfolio](http://127.0.0.1:4173/portfolio/). The preview serves the same subdirectory layout as GitHub Pages.

```sh
npm run check
npx --no-install playwright install --with-deps chromium firefox webkit
npm test
npm run test:a11y
npm run test:lighthouse
```

Set `PORTFOLIO_CAPTURE=1` for full-page and section screenshots. Reports and images go in the ignored `.verification/` directory. See the [verification report](docs/VERIFICATION_REPORT.md) for the executed commands, browser notes and desktop/mobile results.

## Maintain the content

| Location | Purpose |
| --- | --- |
| `index.html` | Homepage, featured project copy, skills, contact, static alternatives, and inactive media examples |
| `styles/` | Type, color, layout, glass, component and motion rules |
| `scripts/` | Theme preference, navigation, motion, journey, diagrams, terminal and optional media |
| `scripts/data/` | Source-pinned graph models and DOM accessors for project and skills text |
| `assets/` | Optimized portrait, social card, local fonts, technology SVGs and project illustrations |
| `tests/` | Subpath preview server, structural checks, cross-browser tests and Lighthouse CI |

Update project text in HTML and the [project evidence](docs/PROJECT_EVIDENCE.md) when claims change. The terminal reads the same HTML. Graph data records an explicit repository, source SHA and evidence paths. Update the relevant flow models and textual outline together.

- [Optical material audit and browser evidence](docs/liquid-glass-audit.md)
- [Design system, licensing and motion](docs/DESIGN_SYSTEM.md)
- [Architecture explorer](docs/ARCHITECTURE_EXPLORER.md)
- [TodoSphere delivery visualization](docs/PIPELINE_VISUALIZATION.md)
- [Terminal commands](docs/TERMINAL_COMMANDS.md)
- [Activate approved screenshots, demos or resume](docs/ADDING_PROJECT_MEDIA.md)
- [GitHub Pages deployment](docs/DEPLOYMENT.md)
- [Audit history](docs/PORTFOLIO_AUDIT.md) and [owner confirmations](docs/OWNER_CONFIRMATION.md)
- [Implementation report](docs/IMPLEMENTATION_REPORT.md), [change log](docs/CHANGELOG_AI.md) and [dependencies](docs/DEPENDENCY_CHANGES.md)
