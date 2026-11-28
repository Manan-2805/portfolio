# Dependency changes

## 2026-11-26

| Scope | Package and version | Reason |
| --- | --- | --- |
| Temporary local verification only | Lighthouse 12.8.2, installed under `/tmp/portfolio-qa-tools` with the owner’s approval | Measure performance, accessibility, best practices and SEO on the local site |
| Removed browser resources | GSAP 3.12.5 and ScrollTrigger 3.12.5, plus Google-hosted Inter and Space Grotesk | The redesign uses native disclosures, CSS, system fonts and no scroll animation dependency |

The portfolio has no package manifest, build dependency, or runtime packages. Browser verification reused the available Playwright and axe-core installations.
