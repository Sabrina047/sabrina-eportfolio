# Sabrina Lin — ePortfolio (rebuilt)

Open `index.html` in a browser or serve the folder using a static web server. For GitHub Pages, upload the five HTML files and `assets/` together to the publishing directory. No build command is required.

## Structure
- `index.html`, `foundation.html`, `design.html`, `research.html`, `technology.html`: original page content and structure.
- `assets/css/base.css`: original foundation and brand styles, in original cascade order.
- `assets/css/components.css`: common component and responsive refinements, in original cascade order.
- `assets/css/home.css`, `home-bc.css`: homepage-only styling and approved B+C layout.
- `assets/js/`: named behavior modules, including navigation, flip cards, search, media, and layout.
- `assets/images/`, `assets/audio/`, `assets/documents/`: original binary assets.

Native HTML anchors handle page navigation. External links, Spotify, YouTube, and mailto require their respective services or local apps. No API credentials are included.

The refactor preserves CSS rule order rather than aggressively deleting overlapping selectors, to avoid changing the approved design. Unreferenced legacy scripts and macOS archive metadata are omitted.

## UX enhancement layer
- `assets/css/ux-upgrade.css`: additive design tokens, responsive bento, illustrative design/research case studies, lightbox, motion/contrast preferences, and progressive native page transitions.
- `assets/js/ux-upgrade.js`: reading progress, keyboard-friendly dialogs, lightweight micro-interactions and local reading preferences. No analytics or personal data collection.
- Illustrative design/research examples are retained. Technology retains the original coursework-focused website project and design system; the optional quiz and duplicate website case study are removed. No formal usability/accessibility certification is claimed.
- External media and websites still require internet access.


Mobile fixes: original single-row Foundation timelines restored. The local images in assets/images/foundation/local are crops of the user's screenshots of the original website, not full-resolution downloads. Remote originals and existing credits are retained, and images upgrade when the remote source loads. Mobile Home shows the original intro on each full visit unless reduced motion is enabled. Music ON/OFF is retained across navigation; audible autoplay remains subject to browser/Spotify policies.
