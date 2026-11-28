# Manan Prajapati · Portfolio

A static developer portfolio for backend development, applied AI, full-stack engineering, and DevOps. The homepage lives in `index.html`, design tokens and layout in `styles.css`, and the optional theme preference in `theme.js`. Project details and navigation rely on HTML, with zero runtime packages or external resource requests.

## Preview locally

From the repository root, run:

```sh
python3 -m http.server 4173 --bind 127.0.0.1
```

Open [http://127.0.0.1:4173/](http://127.0.0.1:4173/). Use a current browser for both color schemes. To maintain the content, update the homepage and its [project evidence](docs/PROJECT_EVIDENCE.md) together.

## Checks

```sh
python3 tests/check.py
node --check theme.js
node --check tests/browser.mjs
git diff --check
```

The GitHub Actions workflow runs package-free structural and syntax checks. Browser verification uses an existing Playwright installation with Chromium and an existing axe-core installation. Provide module paths where the tools are already available. Omit the variables when both packages are resolvable by Node.

```sh
PLAYWRIGHT_MODULE=/path/to/playwright \
AXE_MODULE=/path/to/axe-core \
PORTFOLIO_SCREENSHOTS=/tmp/portfolio-qa \
node --test tests/browser.mjs
```

Leave the local server running. The optional screenshot directory receives full-page desktop and mobile captures in both themes. Set `PORTFOLIO_URL` if using another local port.

For Lighthouse, point an existing Lighthouse CLI at the local server. Run once with the default mobile settings and once with `--preset=desktop`. See the [implementation report](docs/IMPLEMENTATION_REPORT.md) for the recorded tool versions, settings, and results.

## Static hosting

Serve `index.html`, `styles.css`, `theme.js`, and `assets/` together at the same site root. The relative URLs work in a GitHub Pages project subdirectory. The existing canonical URL is [manan-2805.github.io/portfolio](https://manan-2805.github.io/portfolio/). If the host changes, update the canonical URL and absolute Open Graph URLs in `index.html`, along with the test expectation in `tests/check.py`. For GitHub Pages source settings, see [GitHub’s publishing-source instructions](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).

## Audit records

- [Claim-by-claim and technical audit](docs/PORTFOLIO_AUDIT.md)
- [Public project evidence](docs/PROJECT_EVIDENCE.md)
- [Implementation and verification report](docs/IMPLEMENTATION_REPORT.md)
- [Change log](docs/CHANGELOG_AI.md)
- [Dependency changes](docs/DEPENDENCY_CHANGES.md)
