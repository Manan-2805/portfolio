# GitHub Pages deployment

The public portfolio is hosted at [the GitHub Pages project address](https://manan-2805.github.io/portfolio/). All runtime files are static and asset links are relative to the project path. Public GitHub Pages supplies hosting without a paid service.

GitHub Pages serves the repository root on `main`. Changes merged into that branch are published automatically.

To switch to manual publishing, select **GitHub Actions** as the source in **Settings → Pages → Build and deployment**. After approval, run **Publish approved main to GitHub Pages** against `main`. That workflow runs the quality checks and uploads only `index.html`, `assets/`, `scripts/`, and `styles/`. [GitHub Pages custom workflows](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)

GitHub Pages controls the origin-level `/robots.txt`. The project site lives under `/portfolio/`. Sharing metadata uses the public site address. [Robots file scope](https://developers.google.com/crawling/docs/robots-txt/create-robots-txt)

## 2026-12-15 · Published project evidence

Updated project cards, fallback flow text, architecture source links and the TodoSphere pipeline pin. Added SheetMind's verified release link. SpendWise describes behavior on main, GroceryGenie describes the PCM and guest demo paths, and TodoSphere shows its qualified development candidate. The README now links the current Pages delivery and test commands.
