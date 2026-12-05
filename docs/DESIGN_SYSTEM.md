# V3 design system

The original portfolio supplied the floating glass navigation, aurora, orbital portrait, violet accents, technology carousel, and “A thread through time” journey. The audit branch supplied semantic content, accessible project disclosures, asset optimization and resilient storage. V3 extends those pieces into a single page with a wide portrait-led hero, asymmetric project art and two inspectable engineering diagrams.

| Design choice | Implementation |
| --- | --- |
| Surfaces | Violet glass with an upper highlight and soft shadow. Blur is limited to the floating header. Diagram details use an opaque reading surface. |
| Dark palette | Ink `#0d0c1d`, text `#f7f2ff`, violet `#cfbdff`, cyan `#a2e5f1`. |
| Light palette | Paper `#f4f0fb`, text `#231739`, violet `#523995`, teal `#0f6072`. |
| Type | Space Grotesk for display, Inter for reading text, system fallbacks and a system monospace for the terminal. Font weights are limited to the local variable ranges. |
| Composition | Wide-narrow and narrow-wide project pairs on large screens. Each project has its own vector illustration. At mobile widths the portrait sits beside the name, and projects and diagram details stack. |
| Motion | A short hero sequence and visible-on-entry Web Animations. Optional tech strip scroll, pointer tilt and graph pulses take place in the viewport. A motion preference change and hidden document stop decorative enhancements. |

The hero effects end within five seconds per appearance. The technology strip uses a pausable scroll bounce, keeps a single readable list, and yields to keyboard focus, hover and touch. Timeline progress uses cached positions and a transformed decorative rail. The browser paints motion only when the user can see it. The layout reserves space for images and all essential text starts visible.

The responsive menu uses one navigation landmark and restores focus after Escape. Diagram controls use native buttons and selects with a text outline. The terminal preserves tab order after command completion. Forced-colors rules restore borders and diagram wires. Automated checks are evidence for specific states, not a full accessibility conformance determination.

## Asset provenance

- **Portrait and dashboard screenshot** use the owner-provided portfolio portrait and the authentic SpendWise capture already committed in the audit branch. The portrait WebPs remain byte-for-byte identical to the audit branch. The V3 social card uses the same real portrait alongside local type on an illustrated background.
- **Inter** and **Space Grotesk** are Latin variable WOFF2 subsets from Google Fonts, weights 400–700. The SIL Open Font License texts are in `assets/fonts/`. [Inter source](https://github.com/google/fonts/tree/main/ofl/inter) · [Space Grotesk source](https://github.com/google/fonts/tree/main/ofl/spacegrotesk)
- **Technology marks** are unchanged source SVG files. Celery and Ollama come from Simple Icons 16.0.0 under CC0. The other 15 marks come from Devicon v2.17.0 under MIT. The icon packages’ terms do not confer trademark rights. The marks identify tools used in the projects. License copies are in `assets/technologies/`. [Simple Icons release](https://github.com/simple-icons/simple-icons/tree/16.0.0) · [Devicon revision](https://github.com/devicons/devicon/tree/54cfe13ac10eaa1ef817a343ab0a9437eb3c2e08)
- **Project illustrations, control icons and monogram** are original SVGs in this repository. The four project illustrations depict architectural ideas and are labeled as illustrations.
