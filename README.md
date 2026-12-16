# Science Lab

Science Lab is a set of 3D simulators for building science and general science.
Stage 1 is **Envelope Lab**: a wall simulator with three modes. Stage 2 is **Orbital Mechanics**, Stage 3 is **Molecules and Crystals**, and Stage 4 is **Earth Systems** (see below).

| Mode | What you do |
|---|---|
| Assembly | Change the wall layers and the climate. See R-value, heat loss, layer temperatures, dew point, and condensation risk. |
| Thermal Bridge | Compare a stud, a slab edge, and a shelf angle. See the temperature map and the added heat loss. |
| Water | See the five forces that move water, the four wall strategies, five flashing errors, and the four control layers. |

Units are IP only. The app is a study tool. Do not use the results for project design.

## Stage 2: Orbital Mechanics

Orbital Mechanics shows launch, orbits, and transfers around real bodies (Earth, Moon, Mars, Sun). Open it from the hub at `orbital/`.

| Mode | What you do |
|---|---|
| Launch | Pick a start altitude, speed, and angle. See if the craft falls back, orbits, or escapes. |
| Orbits | Pick an orbit by its lowest and highest point. See speed, period, and the shape of the path. |
| Transfer | Move a craft from one circular orbit to another. See the burns, the time, and the fuel. |

Units are metric (km, km/s, and s, min, h, or days). Results are two-body, in one plane. Body data comes from the NASA Planetary Fact Sheet. The app is a study tool.

```
orbital/
  index.html, main.js   shell, store, mode switching
  space.js              shared 3D and time helpers
  bodies.js, physics.js body data and two-body orbit math (tested)
  mode-*.js             the three modes
```

## Stage 3: Molecules and Crystals

Molecules and Crystals is an explorer, not a simulator. You turn, cut, measure, and compare real structures. Open it from the hub at `molecules/`.

| Mode | What you do |
|---|---|
| Molecules | Pick a molecule (air, fuels, indoor air, refrigerants, building plastics). See its shape, bonds, and polarity. |
| Crystals | Pick a crystal (metals, salts, diamond, ice, quartz, calcite). Build a block, show the cell and planes, count neighbors. |
| Compare | Put two structures side by side, such as BCC and FCC iron or diamond and graphite, and see why they behave differently. |

Units: lengths in ångström (1 Å = 0.1 nanometer), angles in degrees, density in g/cm³, molar mass in g/mol. Tap two atoms to measure a distance and tap a third for the angle.

Every structure shows how far to trust it:

- **Reference**: standard textbook lattice constants and bond lengths.
- **Approximate**: reasonable values that are not checked against a source.
- **Schematic**: a drawing that shows the idea, not measured positions (glass, liquid water, polymer chains).

```
molecules/
  index.html, main.js   shell, store, mode switching
  viewer.js             shared 3D atom and bond renderer, picking, measuring
  elements.js, chem.js  element table and geometry helpers (tested)
  molecule-data.js      molecule library
  lattice.js, crystal-data.js   crystal math and crystal library (tested)
  compare-data.js       comparison pairs (tested)
  mode-*.js             the three modes
```

## Stage 4: Earth Systems

Earth Systems shows how the planet changes over time. The first mode is **Louisiana Coast**. Open it from the hub at `earth/`. More Earth modes can slot in later (add a file `earth/mode-*.js` and list it in `earth/main.js`).

| Mode | What you do |
|---|---|
| Louisiana Coast | A survey atlas sheet in 3D (paper tones, contours, degree grid, scale bar, north arrow, cartouche; light paper by day, dark paper "by lamplight" at night). Move a time slider. Deep time (about 7,500 years ago to now) shows the six Mississippi delta lobes, in two published chronologies, with sediment points that flow down the river and build the active lobe while old lobes fade and sink. Recent (1932 to 2070) fades land to water as the slider moves (USGS persistent loss raster), with basin figures, event markers, and the CPRA projection, dashed. **Compare 1932 and now** opens a draggable before and after divider. **Start the story** runs 8 guided steps (deep link `earth/#coast/story/3`; the swipe is `earth/#coast/swipe`; Esc exits). |

Every value carries a trust label and a source you can tap:

- **Reference**: a number read in a published source (USGS, CPRA, USACE, NASA, peer-reviewed papers).
- **Approximate**: from a news report, from a figure label that could not be fully checked, or calculated or drawn between sourced points.
- **Schematic**: a drawing that shows the idea. The delta lobes, the sediment flow paths, the marker places, the place and basin names, the fade between image dates, and the projection line are schematic.

Real data on the map: the present-day coast and rivers (Natural Earth 1:10m, Reference), land height and sea-floor depth (NOAA Coastal Relief Model 2023, averaged to cells of about 1.2 km, Approximate), and land that became water (USGS persistent land change raster, resampled to about 250 m, Approximate). That layer shows persistent loss only, so it is not a map of land on one date. USGS gives the two image dates around each loss, so the fade inside a period is drawn here and labeled Schematic. The 3D height is exaggerated and not linear. Read the contour labels for true depth and height. Full citations, the numbers table, the license notes, and a list of what could not be verified are in `earth/SOURCES.md`. Fonts are IM Fell English and IM Fell English SC (SIL OFL), kept in `earth/fonts/` so the app works offline.

Units: land area in square miles (USGS publishes km², both are shown), rates in km² per year, ages in years ago, flows in cubic feet per second. The app is a study tool.

```
earth/
  index.html, main.js   shell, store, mode switching
  mode-coast.js         Louisiana Coast mode (panels, slider, cards)
  map3d.js              3D atlas map (Three.js): relief, loss overlay shader, swipe, contours, graticule, labels, lobes, markers, camera moves
  atlas.js, atlas-theme.js, atlas-paint.js   relief grid, contours, degree labels, scale bar (pure, tested); atlas colors and contrast; paper texture and hand-lettered labels
  atlas.css             atlas look, light and dark, fonts
  particles.js          sediment points (instanced, one draw call per layer, count set by device)
  swipe.js, story.js    before and after math; the eight story steps and caption tokens (pure, tested)
  coast-dem.js, coast-rivers.js, loss-q.png, loss-s.png   generated data (tools/build-*.py rebuild them)
  fonts/                IM Fell fonts and their license
  chart.js              land loss chart and lobe timeline (SVG)
  coast-data.js         all numbers, with source and trust label on each (tested)
  coast-geo.js          present-day coast outline (generated from Natural Earth)
  time.js               interpolation, projection, lobe states, map math (tested)
  src-chip.js           trust chips and source popovers
  SOURCES.md            citations, numbers table, what is not verified
```

## Run the app on your Mac

The app must come from a web server. It does not open correctly from a double-click.

1. Open Terminal.
2. Go to this folder: `cd` then the folder path.
3. Start a server: `python3 -m http.server 8000`
4. Open `http://localhost:8000` in Safari.
5. Press Control-C in Terminal to stop the server.

## Put the app on GitHub Pages

1. Make a public repository with the name `science-lab`.
2. Upload all files in this folder to the repository.
3. In the repository, open Settings, then Pages. Set the source to the `main` branch, root folder.
4. Open the page address on your iPhone in Safari.
5. Tap Share, then Add to Home Screen.

After each change to a file, increase the cache number in `sw.js` (`science-lab-v5` becomes `science-lab-v6`). The installed app then gets the new files.

## Run the tests

`node --test tests/*.test.mjs` (Node 22). The tests check the numbers against the plan.

## Files

```
index.html            hub page
manifest.json, sw.js  Home Screen install and offline cache
vendor/               Three.js r170 (3D engine)
shared/               styles, 3D stage, controls
envelope/
  materials.js        material library and permeance
  walls.js            preset walls W1 to W4
  physics.js          heat flow, dew point, condensation
  vapor.js            vapor retarder rules (BCI 7.46)
  bridge.js           2D heat-flow solver
  water.js            water rules
  mode-*.js           the three modes
  assembly-*.js, bridge-scene.js   3D models and graph
earth/                Earth Systems (see Stage 4 above)
tests/                number checks
CONTRACT.md           build interfaces (for later stages)
CONTRACT-EARTH.md     Earth Systems rules and interfaces
```

## Sources

- Ching, *Building Construction Illustrated*, 6th edition (BCI), sections 7.22, 7.23, 7.40, 7.44, 7.45, 7.46.
- Archtoolbox R-value table (secondary source for ASHRAE values).
- ASHRAE 90.1 Appendix A steel stud values, from a Masonry Advisory Council summary.
- Earth Systems, Louisiana Coast: USGS land area change 1932 to 2016 (Couvillion and others 2017, SIM 3381); CPRA 2023 Coastal Master Plan; Roberts 1997, Hijma and others 2017, Tornqvist and others 1996 (delta lobe ages); Blum and Roberts 2009 and 2012; National Research Council 2006; USGS OFR 2006-1274 (Barras); USACE, NASA, NOAA, and CPRA pages for the events. Natural Earth 1:10m land and rivers for the coast and river lines; NOAA NCEI Coastal Relief Model for relief; the USGS persistent land change data release for the loss layer. The full list with web addresses and the date each was read is in `earth/SOURCES.md`.

## Known limits

- Heat flow is steady-state.
- The condensation check uses dew point only. It does not calculate vapor movement.
- Vapor retarder rules come from BCI, which reflects codes from approximately 2018 to 2020.
- The wood framing factors (25% and 22%) are typical values. No source is checked.
- Perm values that are not in BCI 7.45 are approximate.
- The steel stud in Thermal Bridge mode gives a whole-wall R of 10.6. The ASHRAE table value gives approximately 9.2. The model has no stud lips.
- Water mode is a rule-based animation, not a fluid simulation.
- Louisiana Coast: the delta lobes, rivers, marker places, and the projection line are schematic. USGS has no land measurement after the 2016 image composite in the pages read. The CPRA no-action figure is only the higher-scenario value ("up to 3,000 square miles"). The calendar year of the plan's Year 50 was not found, so the chart ends at 2070 and says so. The relief is averaged to about 1.2 km, so no height or depth is given for a single place. USGS basin boundaries are not drawn and the basin names are placed by hand.
