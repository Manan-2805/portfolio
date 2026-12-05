# Liquid Glass UI audit

Scope is the buildless portfolio at `/portfolio/`, including the single authored HTML route, every section, generated interaction, responsive state, and gated media template. Baseline was clean at `0fdd955` on `portfolio/v3-premium`. The before images are the existing browser captures of that revision. The site has no authenticated views, backend pages, or other authored routes. Project source links leave the portfolio.

**Materials.** Refractive means sampled backdrop pixels move. Glassmorphism means frosted backdrop without displacement. Solid means an opaque, predictable fill. None means the component does not own a surface. A frosted fallback on a refractive component is a separate rendering mode.

## Coverage ledger

Shared variants are grouped where they use the same source and material. The eight skills groups, four featured projects, four milestones, three extra projects, both graph demos, and their differing states are included.

| ID | Component and source | Previous material → target | Finding and fix | Status and evidence |
| --- | --- | --- | --- | --- |
| 01 | Floating shell · `index.html`, `styles/layout.css`, `scripts/optics.js` | Glassmorphism → refractive after interaction or scrolling | High. Nav used saturating blur with no refraction. A geometry-sized SVG optical layer samples the moving page behind a distinct theme tint and rim. | Optical grid/resize and live nav tests. Firefox/WebKit intentionally frosted. |
| 02 | Open mobile menu · `scripts/navigation-bootstrap.js`, `styles/materials.css` | Glassmorphism → solid | Medium. Expanded text shared a backdrop with the compact shell. Open menu uses stable opaque contrast and closed nav restores its selected tier. | Real mobile menu test and tablet captures. |
| 03 | Brand link and monogram · `styles/layout.css` | Solid/none → solid/none | Existing monogram identifies the site and a native anchor restores the start. Foreground stays outside the backdrop filter. | Retained, navigation keyboard and screenshot evidence. |
| 04 | Nav links, active, hover and focus · `styles/layout.css` | None/solid → none/solid | Medium. Muted label tokens were designed for near-opaque fills. Use a high-contrast tint-aware foreground, keeping active-state fill and focus independent. | Link and focus tests, both themes via axe. |
| 05 | Theme picker and menu button · `styles/base.css`, `styles/layout.css` | Solid → solid | Medium. Some control borders were faint on adjacent tinted surfaces. Apply shared control outline while preserving native select and menu semantics. | Theme, storage, menu and keyboard tests. |
| 06 | Floating back-to-top · `styles/layout.css`, `scripts/navigation.js`, `scripts/optics.js` | Tinted/solid → refractive | Medium. The prior floating control had no optical behavior. Apply the shared lens with a smaller radius/strength, and update hidden state only when it changes. | Live scroll visibility/focus regression and small-lens fixture. |
| 07 | Skip link · `styles/base.css` | Solid → solid | Existing single high-priority keyboard escape to main. Retain its independent fill and outline. | Retained, tested by keyboard. |
| 08 | Hero text, aurora, orbit and portrait · `styles/layout.css`, `styles/motion.css` | None → none | The portrait ring is decorative rather than refractive. Keep the optimized original photo and bounded artwork motion. | Retained, reduced-motion test and desktop/mobile captures. |
| 09 | Hero caption · `styles/layout.css` | Translucent → solid | Low. Its label sat on a mixed hero background without a reason to transmit it. Use an opaque fill. | Hero captures. |
| 10 | CTAs and shared controls · `styles/base.css` | Solid/translucent → solid | Medium. Secondary actions inherited translucent fill. Use the raised control color and consistent border. Maintain primary brand violet and keyboard outlines. | Navigation, contact, input and axe checks. |
| 11 | Technology strip and pause · `styles/layout.css`, `scripts/motion.js` | Mixed translucency → solid chips / none track | Low. Tool names do not benefit from translucency. Keep natural scrolling, pause, logos, and focus. | Motion regression and screenshot evidence. |
| 12 | Four project reading cards and metadata · `styles/components.css` | Translucent → solid | Medium. Shared blur-era material made static reading surfaces arbitrarily translucent. Use elevated opaque matter with existing illustrations, evidence and links. | Four card regression checks and projects capture. |
| 13 | Project illustration, figcaption and tags · `styles/components.css` | Solid/none → solid/none | Existing illustrative art is distinct from screenshots. Labels and tags are flat with bounded hover sheen on the artwork. | Retained, four-card visual check. |
| 14 | Technical details and fallback flow outlines · `styles/components.css` | None / translucent → none / solid | Medium. Explanation panels should have stable legibility. Keep native disclosure focus and complete text fallback. | Project keyboard and no-JS tests. |
| 15 | Architecture shell, canvas and details · `styles/components.css`, `scripts/flow.js` | Translucent/solid → solid | Medium. Outer translucency added no hierarchy to graph, detail or playback states. Unify panel surfaces and keep arrows and text in the foreground. | Interactive browser regression and capture. |
| 16 | Pipeline shell, scenario and status · `styles/components.css`, `scripts/flow.js` | Translucent/solid → solid | Medium. Use one reading material across scenario changes and retain text that identifies all results as simulated. | Success, failure and rollback browser tests. |
| 17 | Both graph node sets, selected/completed/failed and compact · `scripts/flow.js`, `styles/components.css` | Solid → solid | High. Fixed 61-pixel rows constrain multi-line narrow component labels, and failure color alone is weak. Allow taller compact rows, preserve connector geometry, use a dashed failure edge and expose state descriptions. | Narrow graph dimensions and flow regression checks. |
| 18 | Skills grid, eight groups · `styles/components.css` | Translucent → solid | Medium. Uniform material behind skill text and intact semantic terms/descriptions. | axe and full-page captures. |
| 19 | Professional experience · `styles/components.css` | Translucent → solid | Low. Use stable editorial backing for employer text and keep role, dates, and outcomes unchanged. | Full-page capture and terminal experience command. |
| 20 | Journey milestones, rail and labels · `styles/components.css`, `scripts/timeline.js` | Translucent cards / none rail → solid cards / none rail | Low. Chronology has opaque cards and a decorative progress rail. Preserve scroll progress and readable fallback. | Journey capture, no-JS and reduced-motion evidence. |
| 21 | Three projects and experiments · `styles/components.css` | Translucent → solid | Low. Same readable card material while keeping smaller layout and prototype scope. | Full-page capture and structural check. |
| 22 | Terminal frame and output · `styles/components.css`, `scripts/terminal.js` | Solid with old glass border → solid | Low. Keep monospace output perfectly sharp, restore consistent shell/elevation, and retain all command and history behavior. | Terminal regression and section capture. |
| 23 | Terminal input and submit/shortcut variants · `styles/components.css`, `styles/base.css` | Mixed transparency/solid → solid | Medium. Text entry, caret and pressed state use opaque controls. | Keyboard completion, history and literal-input tests. |
| 24 | Contact panel, methods and clipboard message · `styles/components.css`, `scripts/contact.js` | Translucent gradient → opaque gradient / none message | Medium. The contact panel uses opaque colors to preserve emphasis and contrast. Clipboard status remains inline text. | Clipboard success/failure and full-page captures. |
| 25 | Static footer and back link · `styles/layout.css` | None → none | A calm footer requires no material. Keep attribution, phrase and native link. | Retained, full-page and back-to-top test. |
| 26 | Active media image dialog and optional controls · `scripts/media.js`, `styles/components.css` | Solid → solid | Low. Group and space wrapping controls. Gallery keeps opaque content and dedicated dark scrim, and restores focus on dismissal. | Authentic screenshot fixture. Video remains inactive and source-verified. |
| 27 | Future resume/video/gallery states · `index.html` comments | None/inactive → none/inactive | Leave all owner-gated content intact. No media placeholder or broken active link. | Static and browser inactivity checks. Media unavailable for live playback verification. |
| 28 | Theme and optical fallback state · `styles/materials.css`, `scripts/optics.js` | Blur-only without tier diagnostics → frosted/solid fallback | Medium. Unverified engines stay frosted. High contrast, forced colors, reduced transparency, and open navigation prefer opaque. Asset failure leaves a viable shell. | Cross-engine mode, preference and no-JS checks. |

## Renderer and safety

The refinement follows Apple's material guidance as design inspiration. It uses web SVG filter primitives to sample the existing page backdrop behind two controls. The nine-slice field has eight local RGB image patches and a neutral center. Red and green encode the two components of the inward normal along a rounded bevel. The normal magnitude uses a smooth lens slope and an approximation of Snell's law. Patches are placed from measured width, height and corner radius. Sharp text, icons, focus and hit targets are separate from the filter. [Apple material guidance](https://developer.apple.com/design/human-interface-guidelines/materials) · [SVG displacement primitive](https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Element/feDisplacementMap)

The launch view uses the same tinted frost carried by the fallback. Scrolling brings page content beneath the floating header and loads the optical layer. Focusing or pointing to the navigation also activates it. Computed dimensions update only after a geometry or preference change and do not redraw the scene in JavaScript. The browser compositor samples live scrolling content.

The CSP and dependencies are unchanged. Patch images are same-origin. Optical mode is scoped to the Chromium engine family, with CSS frost or solid fallback. CSS syntax support alone does not establish that a browser refracts the backdrop. WebKit engine results cover Playwright's tested build. Native Safari and real mobile GPUs remain unmeasured.

## Visual evidence

- `.verification/liquid-glass/before/` and `after/` hold baseline and revised desktop/mobile screenshots in light and dark themes, plus projects, architecture, pipeline, terminal, journey, and mobile navigation. Revised shots also include the open menu at 768 pixels in both themes and the optical navigation over project content while scrolled.
- `.verification/liquid-glass/*-before-after.png` pairs launch views at the same viewport with the baseline on the left.
- `.verification/liquid-glass/pixel-proof/` holds unfiltered, blur-only, refractive and moving-grid controls, plus browser fallback shots. `measurements.json` records a right edge stripe moving from x=609 to 616 and a left edge stripe moving from x=54 to 49. The grid moved 9 pixels when the backdrop was repositioned, and the lens resized to a 509-pixel filter region. The foreground sample matched across all 1,710 pixels. The added blur control reduced stripe contrast without producing the measured edge displacement.
- Analytical contrast for normal navigation text over arbitrary black-to-white backdrops through the optical tint is at least 6.9:1 in light mode and 7.5:1 in dark mode. That calculation covers the specified text and tint colors. Separate interactive state checks cover the menu, selected tabs, and controls.

## Verification

- `npm run check` and `git diff --check` passed. The static site has no compile or typecheck step. The structural suite checks declared optical surfaces, map files, assets, metadata and inactive media.
- Playwright 1.65.1 ran Chromium, Firefox and WebKit at nine widths from 320 through 1920 pixels. It passed 42 tests with six skips. Chromium passed 16, Firefox 12, and WebKit 14. Two Firefox axe cases retain the baseline browser crash exclusion. Two Chromium-only map-failure cases and two Chromium-only screenshot cases were skipped on the other engines.
- All four executed axe-core 4.14.1 cases passed in Chromium and WebKit, covering desktop and mobile, both themes, and interactive states. Keyboard, reduced motion, JavaScript-disabled content, fallback, and focus checks also passed. The blocked map case exercises an intentional resource failure. Native Safari, OS screen readers, physical mobile GPU performance and owner-gated video playback were outside this verification.
- The optical JavaScript is 5,434 bytes and its eight displacement maps total 3,850 bytes on disk. The renderer loads after scrolling or interaction, and only the two designated small surfaces can apply the filter. The existing 230,000-byte initial Lighthouse budget remains in effect.

Lighthouse 13.6 on headless Chromium 159, run after the browser suite completed. Each profile ran twice against the local GitHub Pages subpath. All configured assertions passed.

| Profile | Performance | Accessibility | Best practices | SEO | LCP | CLS | Blocking |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Mobile 1 | 97 | 100 | 100 | 92 | 2.481 s | 0.0427 | 0 ms |
| Mobile 2 | 100 | 100 | 100 | 92 | 1.354 s | 0 | 8 ms |
| Desktop 1 | 100 | 100 | 100 | 92 | 0.325 s | 0.0017 | 0 ms |
| Desktop 2 | 100 | 100 | 100 | 92 | 0.383 s | 0 | 0 ms |

Initial transfer was 225,374 bytes on all four runs. The first optical version exceeded the transfer gate at 235,766 bytes and showed a mobile layout shift of 0.129 in one run. Deferred lens loading and early Inter loading with no late font swap addressed those issues. SEO 92 reflects the origin-root robots file outside the project-site path. Raw reports are in `.verification/lighthouse-rlOjvZ/`; an additional passing set from the same final source is in `.verification/lighthouse-9UUTNv/`. These are lab results.

The scrolling probe at 1440 × 900 measured three alternating 91-interval samples per material while scrolling the authored project content. Both refractive and frosted modes had a 16.7 ms median and a 16.7–16.8 ms 95th-percentile `requestAnimationFrame` interval. No sampled interval exceeded 25 ms. Motion unrelated to the materials was disabled for this probe. These timings measure the local headless scheduling cadence and do not measure GPU work or establish real-device frame rates. Results are in `.verification/liquid-glass/scroll-timing.json`.

### Teal and amber palette refresh

The refresh changed color tokens for the glass, opaque surfaces, illustrations, controls, focus and status treatments. It kept the existing material assignments and renderer. The new optical tint and navigation text have calculated contrast of at least 6.42:1 in light mode and 5.49:1 in dark mode over the darkest and lightest potential backdrops. The original captures and measurements above document the preceding palette.

The palette passed static checks, linting, HTML validation, and 42 Playwright checks across Chromium, Firefox, and WebKit, with the six existing scoped skips documented above. Chromium's pixel displacement regression and all four executed axe cases passed. Reviewed captures in both themes at desktop and mobile sizes are in `.verification/palette/`.
