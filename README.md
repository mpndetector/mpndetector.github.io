# MPN Detector

A decision-support prototype that answers yes, no or insufficient evidence for suspected myeloproliferative neoplasms.

Live at <https://mpndetector.github.io/>. A static site: HTML, CSS and vanilla JavaScript, no build step, no libraries, no external requests, no trackers, no web fonts. Sounds are synthesized in the browser (no audio files).

## Two parts
- `/` (this folder's `index.html`): the academic project page: title and authors, abstract, the data, methodology, a tabbed results table with the real-data numbers, an example-case carousel (synthetic cases from `assets/cases.js`), limitations and BibTeX. Layout styles are in `assets/page.css`.
- `/demo/`: the interactive demo (multi-omics tool, image tool, method), served from its own repo, `mpndetector/demo`. It calls the demo API on Hugging Face, which trains on fake data only. Its pages link back to the project page. `omics.html`, `method.html` and `images.html` here only redirect old links to it.

## Run
Open `index.html`, or serve the folder (`python3 -m http.server`). Deploy: GitHub Pages from the `main` branch root (`.nojekyll` is included).

## Structure
| Path | What it is |
|---|---|
| `index.html` | shell: header with the symbol controls, mount point, script order |
| `assets/data.js` | all content (edit this to change the page) |
| `assets/app.js` | renders the data, starts the kit |
| `assets/tokens.css`, `base.css`, `components.css`, `controls.css` | design tokens and styles |
| `assets/motion.js`, `transitions.js`, `sound.js`, `controls.js`, `components.js` | the kit: one animation loop, transitions, sound palettes, controls, components |
| `assets/site.config.js` | theme, sound palette, storage key prefix |
| `text.html` | plain text version, built by `node scripts/build_text.js` |
| `tests/` | `site.test.js` (pure logic and the non-negotiables audit) |
| `DESIGN.md` | purpose, tokens, motion and sound spec, decisions |

## Sound, motion and effects
On by default; four symbol buttons in the header turn them off (sound, motion, effects, everything). Motion starts off if your system asks for reduced motion. Choices are remembered in this browser (`mpndetectori1-*` keys).

## Test
`npm test` (or `node tests/site.test.js`).

Theme: Blueprint and math (`blueprint-math`). Built with the dynamic-web-design skill.
