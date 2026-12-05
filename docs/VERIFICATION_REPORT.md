# V3 verification report

This is the historical V3 baseline. The subsequent optical material update has its own [UI audit and verification results](liquid-glass-audit.md).

Executed December 5, 2026 on the local `portfolio/v3-premium` branch. The preview server served `/portfolio/`, the same base path used on GitHub Pages.

## Static and browser checks

| Check | Executed result |
| --- | --- |
| `npm run check` | Passed the Python structural checks, Node project/diagram consistency tests, ESLint 10.15.0, Stylelint 18.2.0, and HTML Validate 11.25.0. |
| Source-path spot check | All 44 project and pipeline node references were checked against the pinned trees. GroceryGenie’s equivalent local recovery tree was used for its merged public revision. |
| Git whitespace | `git diff --check` passed. |
| Browser suite | Playwright 1.65.1 in the pre-existing Playwright verification image passed **35 checks, with four planned skips**. Chromium passed 13, Firefox passed 10, WebKit passed 12. |
| Accessibility | axe-core 4.14.1 reported **zero violations** in the checked Chromium and WebKit dark/light, desktop/mobile and open interaction states. The two Firefox axe cases were skipped after reproducing a browser process crash during axe, including with color contrast disabled. Firefox still passed keyboard and functional cases. |
| Visual captures | 1440-pixel desktop and 390-pixel mobile pages in both themes, plus hero, projects, architecture, pipeline, terminal, journey and open mobile navigation. Other browser checks covered the requested 320, 360, 390, 430, 768, 1024, 1280, 1440 and 1920 widths. |
| Network and console | Final browser suite reported no page errors, failed resources or unexpected outbound runtime requests. |

The native host lacked WebKit GTK/GStreamer libraries. The suite passed in the existing Playwright image with network disabled. Playwright WebKit is an engine check, not coverage of all Safari devices or configurations. Keyboard automation exercised skip and menu focus, native details and diagram buttons, terminal history/completion, media dialog dismissal, and back-to-top. Accessibility results do not establish complete WCAG conformance.

## Lighthouse CI

Lighthouse CI 0.16.1 used Lighthouse 13.6.0 and headless Chromium 159. Two runs per profile. The preview server served uncompressed resources over loopback. These are lab results.

| Run | Performance | Accessibility | Best practices | SEO | LCP | CLS | Blocking |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Mobile 1 | 100 | 100 | 100 | 92 | 1.54 s | 0 | 18 ms |
| Mobile 2 | 99 | 100 | 100 | 92 | 1.56 s | 0 | 3 ms |
| Desktop 1 | 100 | 100 | 100 | 92 | 0.39 s | 0.0045 | 0 ms |
| Desktop 2 | 100 | 100 | 100 | 92 | 0.39 s | 0.0045 | 0 ms |

The first mobile diagnostic runs had CLS 0.20–0.22 while the menu collapsed after paint. Menu initialization before parsing the hero removed that movement. All final thresholds for performance, accessibility, best practices, asset weight, LCP and CLS passed. SEO 92 came from the missing origin-root robots file. A file within `/portfolio/` cannot set origin crawl policy. Lighthouse’s separate agentic-browsing category scored 50 and is outside the portfolio’s specified quality gates.

## Asset budget

| Resource | Bytes |
| --- | ---: |
| Observed initial page transfer in Lighthouse | 220,883 |
| Inter Latin WOFF2 | 48,256 |
| Space Grotesk Latin WOFF2 | 22,288 |
| Portrait WebP alternatives | 8,784 and 21,032 |
| All 17 technology SVG assets | 49,891 |
| Social card, fetched by sharing crawlers | 58,762 |
| Inactive authentic SpendWise screenshot | 32,472 |

The initial transfer budget is 230,000 bytes. Offscreen interactive modules load on approach. Site and source do not bundle a JS framework, server application or runtime package.

## Artifacts

- `.verification/screenshots/` contains the 11 original requested screenshots and local review crops.
- `.verification/lighthouse-EiuAEZ/summary.json` and the profile `reports/` directories contain the four final Lighthouse runs.
- `playwright-report/` contains the cross-browser test report.
- CI archives verification reports and screenshots when the check workflow runs on GitHub.

Hosted GitHub Actions and Pages deployment have not run for this branch. GitHub Pages settings and deployed behavior were outside the local run. The authentic media fixture exercised image enlargement only. Real video playback requires owner-supplied recordings.
