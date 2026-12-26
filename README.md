# Plant Field Guide

An interactive training guide to industrial plant equipment, instrumentation and valves. Every page has an isometric cutaway drawing with numbered parts, a live simulation with real field faults, technical sections, troubleshooting tables and a knowledge check.

**132 pages in three guides:**

| Guide | Pages | Covers |
|---|---|---|
| Industrial Instrumentation | 36 (`i01`–`i36`) | Pressure, temperature, flow, level, final control elements, 4–20 mA, HART, PLC/DCS I/O, PID, analyzers, P&ID symbols |
| Industrial Valves | 20 (`v01`–`v20`) | Gate, globe, ball, butterfly, plug, knife gate, needle and manifolds, diaphragm, pinch, checks, relief, regulators, solenoids, three-way, operators and actuators, selection |
| Plant Equipment | 76 (`m01`–`m76`) | Pumps, seals, bearings, couplings, alignment, compressed air, steam, heat exchangers, boilers, hydraulics, power transmission, motors and drives, piping, safety devices, fans and HVAC, PLC programming, electrical fundamentals, rigging, procedures, maintenance strategy, whole-plant scenarios, welding and cutting, working safely, shop skills |

## Viewing it

Open `index.html` in a browser. Everything is static HTML and JavaScript with no build step needed to view. Every page in `pages/` also works on its own.

The app includes:
- search
- a glossary
- learning paths
- role tracks
- symptom-based troubleshooting
- page checks with on-the-job judgment questions
- a review quiz
- printable field sheets
- offline HTML packs

### What needs claude.ai

The live app runs as a Claude artifact. These features use the artifact's shared storage, so they only work there:
- Team view, skill sign-offs with evidence photos, and training records
- Site-specific notes and photos per page
- Syncing progress between people

Opened anywhere else, the app falls back to single-user mode, and progress is saved in that browser.

## Repository layout

```
index.html              The built app (all three guides)
pages/                  The 132 built pages (iNN, vNN, mNN)
src/app/                App shell, team/site/sign-off code, and data:
                        page lists, glossary, paths, roles, skills,
                        symptoms, field cards, judgment questions
src/plant-equipment/    Plant equipment page sources (X-body.html + X-main.js)
                        and the shared engines: common.js (drawing),
                        proc.js (procedures), scen.js (whole-plant scenarios)
src/valves/             Valve guide page sources
src/instruments/        Instrumentation guide page sources and tab list
src/drawing/            Realistic drawing look (shading, shadows, bolt holes,
                        motor ribs, weld beads), added by the app build
tools/                  Page-adding and page-test scripts
docs/                   Project plan, build notes, accuracy review
```

## Building

The build scripts were written for the original workspace and use absolute paths under `/home/claude/`. To rebuild, either recreate that layout or edit the paths at the top of each script.

- **Plant equipment page:** `python3 build.py X "Title"` in `src/plant-equipment`. It combines `X-body.html` and `X-main.js` with `common.js`, and with `proc.js` or `scen.js` where the page uses them, into `X.html`.
- **App:** `python3 build.py` in `src/app`. It builds `index.html`, copies every page into `pages/`, and adds the realistic drawing look to each page with a drawing.
- **Drawing look only:** `python3 src/drawing/look.py pages` adds the look to built pages that do not have it. A page that has it is not changed. Shapes for single pages are in `src/drawing/detail.py`, by page id. In a recreated workspace, keep `drawing/` next to `app/`.
- **Tests:** `tools/tpage.py` loads a page in Playwright and saves screenshots; checks also run at 390 px phone width.

## Accuracy

The pages are for training. Simulation numbers that don't come from a standard are illustrative and labelled so. The equipment maker's documentation, your site's procedures and the referenced standards always govern. Have a qualified person review content before you use it for formal qualification.
