# Dependency changes

## 2026-12-05 · V3 verification and assets

The owner approved the development-only packages below before installation. The lockfile records their transitive dependencies. GitHub Pages serves the static files directly and has no npm dependency or build requirement.

| Development package | Version | Purpose |
| --- | --- | --- |
| ESLint | 10.15.0 | JavaScript verification and disallowed execution patterns |
| Stylelint | 18.2.0 | CSS syntax and property checks |
| HTML Validate | 11.25.0 | HTML and semantic attribute checks |
| Playwright Test | 1.65.1 | Chromium, Firefox and WebKit browser checks |
| axe-core | 4.14.1 | Accessibility checks in the browser |
| Lighthouse CI | 0.16.1 | Repeated local performance audits and artifacts, with Lighthouse 13.6.0 |

The local fonts and technology SVGs are public licensed assets, not npm dependencies. See [asset provenance](DESIGN_SYSTEM.md#asset-provenance).

## 2026-11-26

| Scope | Package and version | Reason |
| --- | --- | --- |
| Temporary local verification only | Lighthouse 12.8.2, installed under `/tmp/portfolio-qa-tools` with the owner’s approval | Measure performance, accessibility, best practices and SEO on the local site |
| Removed browser resources | GSAP 3.12.5 and ScrollTrigger 3.12.5, plus Google-hosted Inter and Space Grotesk | The redesign uses native disclosures, CSS, system fonts and no scroll animation dependency |

The portfolio has no package manifest, build dependency, or runtime packages. Browser verification reused the available Playwright and axe-core installations.
