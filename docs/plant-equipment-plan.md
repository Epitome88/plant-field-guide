# Plant Equipment Guide — Project Plan

## Decisions (2026-11-15)
- **Requested by Adam:** add the equipment that moves and transforms the fluid, following Claude's suggested list in order, starting with pumps. Adam's words: "start at your number 1 and just work down the list".
- **Added by Adam on 2026-11-15:** a section on PLC programming and operations (HMIs and so on), at the end of the list. The Instrumentation Guide already covers PLC/DCS I/O (page 30) and PID loops (page 31); the new pages link to those rather than repeat them.
- **Format:** a third guide inside the Plant Field Guide app (https://claude.ai/artifact/5sqMZU6SZty6dNrMTB5T9D), using page keys m01 onward (41 in the original plan; Phases 2–4 bring it to 76).
- **Depth:** the same as the other guides:
  - an isometric cutaway with numbered callouts
  - part details
  - a live simulation with real field faults
  - technical sections
  - troubleshooting
  - safety notes and a P&ID symbol
- **Delivery:** one standalone artifact per page. Each page is also added to the app as it's built.
- **Build files:**
  - /home/claude/pe holds the page sources (`X-body.html`, `X-main.js`); `build.py` builds them into `X.html`.
  - In /home/claude/app, `mtabs.json` lists the built pages, and `mterms.json`, `rel.json` and `paths.json` hold the glossary terms, cross-links and learning paths.
  - To add a page: rerun app `build.py`, then republish `index.html` and the new `pages/mNN.html` (patch mode).
  - A local copy of this doc is kept at /home/claude/plant-equipment-plan.md; build notes are in the two details docs.

## Pages (planned)
| # | Section | Page | Status |
|---|---|---|---|
| 01 | Pumps | Centrifugal pump (end-suction): impeller, volute, wear rings, NPSH and cavitation | done |
| 02 | Pumps | Pump and system curves: operating point, throttling vs VFD, parallel and series | done |
| 03 | Pumps | Gear pump (external and internal) | done |
| 04 | Pumps | Air-operated double-diaphragm pump and metering pumps | done |
| 05 | Pumps | Progressive cavity pump | done |
| 06 | Seals, bearings and couplings | Packing vs mechanical seals; seal flush plans | done |
| 07 | Seals, bearings and couplings | Rolling bearings and lubrication | done |
| 08 | Seals, bearings and couplings | Flexible couplings | done |
| 09 | Seals, bearings and couplings | Shaft alignment (dial indicator and laser) | done |
| 10 | Compressed air | Rotary screw compressor | done |
| 11 | Compressed air | Reciprocating compressor | done |
| 12 | Compressed air | Dryers, filters, drains and leaks | done |
| 13 | Steam and heat transfer | Steam traps | done |
| 14 | Steam and heat transfer | Shell-and-tube heat exchanger | done |
| 15 | Steam and heat transfer | Plate heat exchanger | done |
| 16 | Steam and heat transfer | Firetube boiler basics | done |
| 17 | Hydraulics | Hydraulic power unit | done |
| 18 | Hydraulics | Directional valves and cylinders | done |
| 19 | Hydraulics | Accumulators | done |
| 20 | Power transmission | Gear reducer | done |
| 21 | Power transmission | Belt and chain drives | done |
| 22 | Power transmission | Belt conveyor | done |
| 23 | Motors and drives | Induction motor | done |
| 24 | Motors and drives | Starters (across-the-line and soft starter) | done |
| 25 | Motors and drives | Variable frequency drive | done |
| 26 | Piping components | Flanges, gaskets and bolt torque | done |
| 27 | Piping components | Strainers and expansion joints | done |
| 28 | Piping components | Pipe supports and hangers | done |
| 29 | Safety devices | Rupture disc | done |
| 30 | Safety devices | Flame arrester and tank breather valve | done |
| 31 | Safety devices | Lockout/tagout points on real equipment | done |
| 32 | Fans and HVAC | Centrifugal fan and dampers | done |
| 33 | Fans and HVAC | Refrigeration cycle | done |
| 34 | Fans and HVAC | Cooling tower | done |
| 35 | PLC programming and operations | PLC hardware and the scan cycle | done |
| 36 | PLC programming and operations | Ladder logic basics: contacts, coils, seal-in, interlocks | done |
| 37 | PLC programming and operations | Timers, counters and sequences | done |
| 38 | PLC programming and operations | Analog scaling and alarms | done |
| 39 | PLC programming and operations | HMI screens and alarm management (ISA-101, ISA-18.2) | done |
| 40 | PLC programming and operations | Industrial networks (EtherNet/IP, Modbus, Profinet) | done |
| 41 | PLC programming and operations | Troubleshooting with a PLC: online monitoring, forces, I/O status | done |
| 42 | Plant scenarios | Whole-plant troubleshooting scenario (Heater Unit 100) | done |
| 43 | Electrical fundamentals | Reading control schematics and wiring diagrams | done |
| 44 | Electrical fundamentals | Using a multimeter safely | done |
| 45 | Electrical fundamentals | Insulation resistance testing | done |
| 46 | Electrical fundamentals | Three-phase power and transformers | done |
| 47 | Electrical fundamentals | Grounding and bonding | done |
| 48 | Electrical fundamentals | Arc flash and NFPA 70E | done |
| 49 | Reading drawings | P&ID, piping isometric and loop sheet | done |
| 50 | Millwright skills | Rigging and lifting | done |
| 51 | Millwright skills | Precision measurement: micrometer and bearing seat | done |
| 52 | Millwright skills | Pneumatic circuits | done |
| 53 | Millwright skills | Dust collection: pulse-jet baghouse | done |
| 54 | Millwright skills | Confined space entry | done |
| 55 | Hands-on procedures | Pump bearing replacement with an induction heater | done |
| 56 | Hands-on procedures | Cartridge mechanical seal installation | done |
| 57 | Hands-on procedures | DP transmitter calibration, as-found and as-left | done |
| 58 | Hands-on procedures | Control valve trim change and repack | done |
| 59 | Maintenance strategy | Vibration analysis: reading the spectrum | done |
| 60 | Maintenance strategy | Oil analysis and the lubrication program | done |
| 61 | Maintenance strategy | Root cause analysis | done |
| 62 | Maintenance strategy | P-F curve, PM vs condition monitoring, work orders | done |
| 63 | Plant scenarios | Whole-plant scenario: compressed air room | done |
| 64 | Plant scenarios | Whole-plant scenario: boiler house | done |
| 65 | Plant scenarios | Whole-plant scenario: packaging line | done |
| 66 | Welding and fabrication | Arc welding: processes, settings and the weld pool | done |
| 67 | Welding and fabrication | Weld symbols (AWS A2.4) | done |
| 68 | Welding and fabrication | Weld inspection, preheat and distortion | done |
| 69 | Welding and fabrication | Oxy-fuel and plasma cutting | done |
| 70 | Working safely | Fall protection and ladders | done |
| 71 | Working safely | Overhead cranes and forklifts | done |
| 72 | Working safely | Work permits: hot work, line breaks, excavation | done |
| 73 | Shop skills | Fasteners, hoses and fittings | done |
| 74 | Shop skills | Machining basics: speeds, drilling, tapping | done |
| 75 | Shop skills | Reading mechanical prints and GD&T | done |
| 76 | Shop skills | Shop math | done |

## Phase 2 (added 2026-11-20)
Adam asked what the guide was missing, then said "continue as you see fit". Claude's suggested order:
1. Troubleshoot view in the app: start from a symptom (done: now 56 symptoms, also in search).
2. Whole-plant scenario (done: page 42).
3. Electrical fundamentals section (done: pages 43–48).
4. Reading drawings (done: page 49).
5. Knowledge checks (done: 5-question check at the end of every page, built from its parts and glossary terms; best score saved; Review quiz view with 10 mixed questions from pages marked done).
6. Printable field cards (done: 14 cards in the Field cards view, print all or one).
7. Millwright skills (done: pages 50–54).

## Phase 3 (added 2026-11-21, build in order)
Adam asked what to add next and said "Start with one and continue".

1. **Team mode** — done. App route `#/team`. Each trainee's done pages and check scores sync to `team/{id}` (Contributors write their own; Editors/owner read all). Supervisors (Editors) sign off practical skills (`skills.json`, 21 skills) stored in `signoffs/{trainee}__{skill}`, readable by everyone. Share trainees as Contributor, supervisors as Editor.
2. **Hands-on procedure sims** — done: pages 55–58 (valve trim change and repacking combined on page 58). Shared decision engine `pe/proc.js`. Two new team sign-off skills (bearing replacement, valve trim/repack).
3. **Maintenance strategy** — done: pages 59 (vibration spectrum), 60 (oil analysis and lube program), 61 (RCA), 62 (P-F curve, PM vs CBM, work orders).
4. **More whole-plant scenarios** — done: pages 63 (compressed air room), 64 (boiler house), 65 (packaging line), on a shared scenario engine `pe/scen.js`.
5. **Accuracy review pass** — done: see `claude/accuracy-review-2026-11-21.md` (121 pages swept; 6 pages corrected).
6. **Welding and fabrication** — done: pages 66 (arc welding sim), 67 (weld symbols), 68 (inspection, preheat, distortion). Two more team sign-off skills (fillet weld to WPS, visual weld inspection): 21 total.

## Phase 4 (added 2026-11-21)
Adam asked what the guide was lacking. Claude listed 8 gaps; Adam said "Start with 3&4 then do 5&6", then "After that do 7&8".

3. **Site-specific content**: done. Each page has a site notes card that supervisors (Editors) can edit. It holds local tags, notes, key specs, site procedure steps, document references and photos (`assets` uploads), stored in `site/{pageKey}`. The plant name is in `site/_plant`. All site notes are listed at `#/site`.
4. **Evidence sign-offs**: done. Assessing a skill means:
   - ticking each observed step (Sign off only enables when all are ticked)
   - recording the equipment or job, a note and the recert interval
   - adding an evidence photo
   - or marking "Not yet: needs practice"

   Skills show as current, due within 30 days, or expired. Each person has a printable training record at `#/record/{id}`.
5. **Field use**: done.
   - Print button: a one-sheet field version of each page, including the site notes (`#/sheet/{k}`).
   - Offline button: a single HTML pack for the page, path or track level.
6. **Role tracks**: done. Five roles (Millwright, I&E, Operator, Welder, Reliability), each with Foundation, Core and Advanced levels of pages and skills (`roles.json`). The track is shown at `#/track` and on the home page. The team table shows each person's role and track %.
7. **Missing topics**: done. Pages 69–76:
   - 69 cutting
   - 70 fall protection and ladders
   - 71 cranes and forklifts
   - 72 permits
   - 73 fasteners and hydraulic fittings
   - 74 machining
   - 75 print reading and GD&T
   - 76 shop math

   These add two new sections, "Working safely" and "Shop skills", each with a learning path. Nine more sign-off skills: cut, fall, crane, fork (36-month recert), permit, torque, hose, drill, insp. That brings the total to 30.
8. **Deeper checks**: done.
   - **Judgment questions:** 208 "What would you do?" on-the-job questions (`judg1–3.json`): two per plant page and one per instrument and valve page. Page checks now mix in up to 2 of them, and they also appear in the review quiz.
   - **Simulator results:** graded runs are captured by the app as people use the pages. The app reads:
     - Score readouts on drill pages
     - `data-pjob` / `data-pclean` from `proc.js` on procedure pages
     - `data-fix` / `data-fixc` from `scen.js` and page 42 on scenario pages

     Results are stored per page and synced in `team/{id}.sim`. They show on the page ("Hands-on practice"), in the team table (Sim column), in the trainee's weakest simulator pages, and on the training record.

## Pages built (index)
Full build notes for each page are in `claude/plant-equipment-details-01-24.md` and `claude/plant-equipment-details-25-48.md` (which also holds pages 49 onward).

| # | Page | Artifact |
|---|---|---|
| 01 | Centrifugal pump | https://claude.ai/artifact/E1uxfd83yNqU9q8rmhxjVP |
| 02 | Pump and system curves | https://claude.ai/artifact/SpZ1u7PDFetG8HUviHfZYd |
| 03 | Gear pump | https://claude.ai/artifact/U6rPQ5zcbLCXxq7QKEgwHE |
| 04 | Diaphragm pumps: AODD and metering | https://claude.ai/artifact/4ea3b1fmTyxVBaAteDRr17 |
| 05 | Progressive cavity pump | https://claude.ai/artifact/RdzrGhSoidhnGGiQ5y6PmA |
| 06 | Shaft seals: packing, mechanical seals and flush plans | https://claude.ai/artifact/3q7RW97fakhot9KFhaB1gW |
| 07 | Rolling bearings and lubrication | https://claude.ai/artifact/XM45knA66TYPqozkNXwQcH |
| 08 | Flexible couplings | https://claude.ai/artifact/UsRVo8m2AP21w7usoCaErC |
| 09 | Shaft alignment: dial indicators and laser | https://claude.ai/artifact/6VFFsq2jV1VKF2hn2CkR7p |
| 10 | Rotary screw compressor | https://claude.ai/artifact/UeqiNVwodYWvcAE1PtknWx |
| 11 | Reciprocating air compressor | https://claude.ai/artifact/JKDMZju5iSpTkbWeqS4nUd |
| 12 | Dryers, filters, drains and leaks | https://claude.ai/artifact/QezHPPc9jAizbmH1BLSpLm |
| 13 | Steam traps | https://claude.ai/artifact/JsivdD31jZJZHBjbtavG5m |
| 14 | Shell-and-tube heat exchanger | https://claude.ai/artifact/SKFCKzQ6zDLzH1k4UWgKFB |
| 15 | Plate heat exchanger | https://claude.ai/artifact/NHcJrGKYQMpjMgojJV7kbV |
| 16 | Firetube boiler basics | https://claude.ai/artifact/1bj6Qzj3t3GDgKmfneXCr7 |
| 17 | Hydraulic power unit | https://claude.ai/artifact/VU5DBJFqpEWPzh7J2PviET |
| 18 | Directional valves and cylinders | https://claude.ai/artifact/Hw7AMvAPCqjmtaG5SiLG2B |
| 19 | Hydraulic accumulators | https://claude.ai/artifact/M3X2ErJ6Epo3x1Kp4chVuX |
| 20 | Gear reducer | https://claude.ai/artifact/FpG6xrTTAsQdfGYdjaL5ed |
| 21 | Belt and chain drives | https://claude.ai/artifact/DzWaXoFQvRYqgBo2foRvBv |
| 22 | Belt conveyor | https://claude.ai/artifact/4YJEMfETKhQVe5JCM78paJ |
| 23 | Three-phase induction motor | https://claude.ai/artifact/CepoVvT2dL31VvC1aR4jin |
| 24 | Starters (across-the-line and soft starter) | https://claude.ai/artifact/GtRF4ViG7GtvBjD1oXn58o |
| 25 | Variable frequency drive | https://claude.ai/artifact/BXTZKvLLbM7f9HCLZz1AfL |
| 26 | Flanges, gaskets and bolt torque | https://claude.ai/artifact/6CDvGse9fJMHQVie4Cf7dx |
| 27 | Strainers and expansion joints | https://claude.ai/artifact/SERrGgWKUqFRJhJqe2tR5j |
| 28 | Pipe supports and hangers | https://claude.ai/artifact/WyMMXhRE3McwBq8py2D5nM |
| 29 | Rupture disc | https://claude.ai/artifact/Mz3nHYLPEiLnqFJzhsrFqo |
| 30 | Flame arrester and tank breather valve | https://claude.ai/artifact/HaCNYfERXVJ1yUbakBi5em |
| 31 | Lockout/tagout points on real equipment | https://claude.ai/artifact/4tU3aZykLB4pzknUJ5gN9o |
| 32 | Centrifugal fan and dampers | https://claude.ai/artifact/KZA8K38qfSUJLz3E5oBQHP |
| 33 | Refrigeration cycle | https://claude.ai/artifact/BzT6eMaMkZrztU5sNdveN3 |
| 34 | Cooling tower | https://claude.ai/artifact/VHmNTKCdRf1yp4AREZKurT |
| 35 | PLC hardware and the scan cycle | https://claude.ai/artifact/UBvatDpLwRMKfonvetv7sY |
| 36 | Ladder logic basics: contacts, coils, seal-in, interlocks | https://claude.ai/artifact/AD9RuuoLVwkc9CAWcCL8T4 |
| 37 | Timers, counters and sequences | https://claude.ai/artifact/Sicc4rQwPxuQYsN9A1NTc2 |
| 38 | Analog scaling and alarms | https://claude.ai/artifact/EtHkvuiLt1erTCimDq4EZD |
| 39 | HMI screens and alarm management (ISA-101, ISA-18.2) | https://claude.ai/artifact/1HysGMquSQ7UnmQyov3i1G |
| 40 | Industrial networks (EtherNet/IP, Modbus, Profinet) | https://claude.ai/artifact/ENjXDNmDu64xFfk8GMKJnx |
| 41 | Troubleshooting with a PLC: online monitoring, forces, I/O status | https://claude.ai/artifact/UAcPgZsz6uhXs24ptP9UxS |
| 42 | Whole-plant troubleshooting scenario (Heater Unit 100) | https://claude.ai/artifact/JUMxUKCbARidq2iPP4xiTF |
| 43 | Reading control schematics and wiring diagrams | https://claude.ai/artifact/5Q45FCMEDBGNH6Xdpnq8my |
| 44 | Using a multimeter safely | https://claude.ai/artifact/2mToKC6mjPKYF2sKTKKgoB |
| 45 | Insulation resistance testing | https://claude.ai/artifact/Q3of5RW1ntyBnaJdFNaRUk |
| 46 | Three-phase power and transformers | https://claude.ai/artifact/1duqXxzuH4LoowUis9Bigm |
| 47 | Grounding and bonding | https://claude.ai/artifact/DcmKeicUKwRjgYzkATX1xK |
| 48 | Arc flash and NFPA 70E | https://claude.ai/artifact/8TBtJDqnMXmvjWVhugPY5v |
| 49 | Reading drawings: P&ID, piping isometric and loop sheet | https://claude.ai/artifact/Ug4y3kpsZ3faGt5vbMW584 |
| 50 | Rigging and lifting | https://claude.ai/artifact/TGRSnMKz2mr7upUHwbCQhe |
| 51 | Precision measurement: micrometer and bearing seat | https://claude.ai/artifact/9E81ERL52b7vX1NTqsr711 |
| 52 | Pneumatic circuits | https://claude.ai/artifact/CgGokGFdCiTy5j5sv7Ejt8 |
| 53 | Dust collection: pulse-jet baghouse | https://claude.ai/artifact/MGZGwxHGjVUbgy9m3tGWpi |
| 54 | Confined space entry | https://claude.ai/artifact/QLBNRiKdWppvMFxWPYNcxs |
| 55 | Procedure: bearing replacement | https://claude.ai/artifact/Eba76NTxsW5sDoB6eeUKVP |
| 56 | Procedure: cartridge seal installation | https://claude.ai/artifact/QP6G3WdM8v9SBQeVj1kpVN |
| 57 | Procedure: transmitter calibration | https://claude.ai/artifact/C8QvBjC5u63y9zQVkL5ixG |
| 58 | Procedure: control valve trim change and repack | https://claude.ai/artifact/8i4UEsY2BTwpz7dAtRiH2J |
| 59 | Vibration analysis | https://claude.ai/artifact/BmTgKVB2HB4jdVuHgdj8Sa |
| 60 | Oil analysis and lubrication program | https://claude.ai/artifact/9Avck9iUg69nXPYKdLayFL |
| 61 | Root cause analysis | https://claude.ai/artifact/CXmjL7QHYwB4HqWmgH4eqV |
| 62 | Maintenance strategy: P-F, PM vs CBM, work orders | https://claude.ai/artifact/Xmso7hjcb5gmYb3MJ8E3yy |
| 63 | Whole-plant scenario: compressed air room | https://claude.ai/artifact/3jQsR3MGenEfT86hoP6DYp |
| 64 | Whole-plant scenario: boiler house | https://claude.ai/artifact/77P9bQVZRCThZzXRUH1uCQ |
| 65 | Whole-plant scenario: packaging line | https://claude.ai/artifact/LYLeMq9kZNCy6jyvj4oFop |
| 66 | Arc welding processes and the weld pool | https://claude.ai/artifact/Nmn6CJhWenZDPKA98QED9d |
| 67 | Weld symbols | https://claude.ai/artifact/XWnw9FmC5QGm4JYuvmhtHy |
| 68 | Weld inspection, preheat and distortion | https://claude.ai/artifact/WXpX2bUjy5L4GcRgmMYVjG |
| 69 | Oxy-fuel and plasma cutting | https://claude.ai/artifact/BHp4GY5MovUahwnF9Ft7yU |
| 70 | Fall protection and ladders | https://claude.ai/artifact/2gxokAt7fndgeEZQbMZtAm |
| 71 | Overhead cranes and forklifts | https://claude.ai/artifact/NHG584CW4g8CUJNJM534Tv |
| 72 | Work permits | https://claude.ai/artifact/Mnk5mZS9zviktpWBvTHuFF |
| 73 | Fasteners, hoses and fittings | https://claude.ai/artifact/3G7WuDodXuo8HfDkPY9tT6 |
| 74 | Machining basics | https://claude.ai/artifact/Sx2G7KR7B28Ls2Lu5LWexq |
| 75 | Reading mechanical prints and GD&T | https://claude.ai/artifact/BjV6uPPWSoiJWFhyYFVpZ3 |
| 76 | Shop math | https://claude.ai/artifact/MPPgZYFGgxn2eev8qdNeZe |
