# Science Lab: Build Contract, Stage 4: Earth Systems

Stage 4 is a time-based explorer for Earth topics. The first mode is **Louisiana Coast** (`earth/`). Stages 1 to 3 are finished. Do not change their behavior. Reuse `shared/style.css`, `shared/ui.js`, and `shared/scene.js` as they are.

## 0. Ground rules

- Static site, ES modules, no build step, no runtime dependencies. Three.js r170 is vendored (`vendor/`). The import map is the same as in `molecules/index.html`.
- Look: the existing neutral "analysis software" style. Light and dark themes. UI text: short plain words, sentence case, active voice, no contractions.
- Units: land area in square miles (km2 shown beside it), rates in km2 per year, ages in years ago, flows in cubic feet per second, scene units in kilometers.
- Pure modules (`coast-data.js`, `coast-geo.js`, `time.js`) have no DOM and no Three.js and run in Node 22 (`node --test tests/earth-*.test.mjs`).
- Selection must never move the camera. The view is framed once at mount and on "Reset view" or "Top view".

## 1. Honesty rules (the most important part)

Accuracy is the first requirement of this stage.

1. **No number without a source.** Every value in `coast-data.js` has a `source` (a key of `SOURCES`) and a `trust` label. `tests/earth-coast.test.mjs` fails if one is missing, if a source is unused, or if a source has no web address.
2. **Three trust labels**, shown on screen as a chip that opens the citation:
   - `reference`: read in a published source.
   - `approximate`: from a news report, from a figure label that could not be fully checked, or calculated or drawn between sourced points.
   - `schematic`: a drawing that shows the idea. Never present a schematic shape as measured.
3. **Where sources disagree, keep both.** Lobe ages (Roberts 1997 and Hijma and others 2017), Wax Lake Outlet (1941 or 1942), Old River Control (1962 or 1963), Caernarvon (1991 or 1992).
4. **Never state a number that was not found in a source.** If it could not be verified, leave it out and add it to `NOT_VERIFIED` in `coast-data.js` (it also appears in `earth/SOURCES.md`).
5. **Projections are dashed and named.** The scenario is named on screen. A line drawn between two sourced points is labeled Schematic.
6. Update `earth/SOURCES.md` whenever a source or a number changes. Record the date each source was read (`READ_DATE`).

## 2. Files

```
earth/index.html        shell page
earth/main.js           store, mode switch, panel tabs
earth/store.js          tiny observable store
earth/mode-coast.js     Louisiana Coast mode
earth/map3d.js          3D map
earth/chart.js          SVG charts
earth/src-chip.js       trust chips and source popovers
earth/coast-data.js     data (pure)
earth/coast-geo.js      present-day coast outline (generated, pure)
earth/time.js           math (pure)
earth/SOURCES.md        citations and numbers table
tests/earth-coast.test.mjs
```

## 3. Mode interface

```js
export default {
  id: 'coast', label: 'Louisiana Coast',
  panelTitles: { a: 'Time', b: 'Chart', c: 'Events and causes' },
  mount(ctx),     // ctx = { stageEl, panelA, panelB, panelC, summaryEl, store, stage, isNarrow() }
  unmount(),
};
```

`main.js` creates the stage (`createStage` from `shared/scene.js`), calls `mount`, and calls `unmount` before the stage is disposed. To add a mode, create `earth/mode-xxx.js`, import it in `main.js`, and add it to `MODES`. Add the file to `FILES` in `sw.js` and bump the cache number.

## 4. Data interfaces (`coast-data.js`)

- `SOURCES[key] = { short, title, by, year, kind, url }`.
- `LAND_SERIES.points[] = { year, observed, modeled, hurricaneLow? }` in km2, decimal years, ordered.
- `LOBES[] = { id, name, color, roberts: {start,end,source,trust}|null, hijma: {start,end,possStart,possEnd,...}|null, shape: [[lon,lat]...], label }`. Ages are years ago. `shape` is schematic.
- `EVENTS[] = { id, year, title, when, what, numbers: [{label, value, unit, source, trust, alsoSource?}], sources[], trust, pos: [lon,lat] }`. `year` is when the marker turns on. `pos` is schematic.
- `CAUSES[] = { id, title, claims: [{ text, source, trust }] }`. One citation per claim.
- `PROJECTION`: the CPRA no-action figure, its horizon, and the notes on what is drawn.

## 5. `time.js` interfaces

`landAt(year, field)`, `lostSince1932(year)`, `lossAt(year)` (measured to 2016.1, then a straight-line projection), `rateAt(year)`, `lobeState(lobe, yearsAgo, chron)` (`hidden`, `active`, `abandoned`, `nodata`, with `possible`), `lonLatToKm(lon, lat)`, `squareSide(km2)`, `niceTicks(min, max, n)`.

## 6. Present-day coast

`coast-geo.js` is generated. Source: Natural Earth 1:10m land v4.1.0 (public domain) through `world-atlas@2.0.2` (file `land-10m.json`). Decode with `topojson-client`, clip to `COAST_BOX`, round to 0.001 degree. Do not edit it by hand. If USGS land-water polygons become reachable, add them as new Reference layers. Keep the schematic lobes labeled Schematic until they are replaced by real geometry.
