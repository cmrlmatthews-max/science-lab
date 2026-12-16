// earth/time.js  pure math for the Louisiana Coast mode. No DOM, no Three.js. Runs in Node.
// Land area series interpolation, projection path, delta lobe states, and small helpers.

import { LAND_SERIES, LAND_FACTS, PROJECTION, KM2_PER_MI2, MI2_PER_KM2, EVENTS, LOBES, LOSS_PERIODS, BASINS, BASIN_DATES } from './coast-data.js';

const PTS = LAND_SERIES.points;
export const FIRST_YEAR = PTS[0].year;
export const LAST_YEAR = PTS[PTS.length - 1].year;

export const km2ToMi2 = (km2) => km2 * MI2_PER_KM2;
export const mi2ToKm2 = (mi2) => mi2 * KM2_PER_MI2;

/**
 * Linear interpolation of a series field between measured dates.
 * Returns null outside the measured range (before 1932 or after the last USGS date).
 * @param {number} year decimal year
 * @param {'modeled'|'observed'} [field]
 * @returns {number|null} land area in km2
 */
export function landAt(year, field = 'modeled') {
  if (!Number.isFinite(year) || year < FIRST_YEAR || year > LAST_YEAR) return null;
  for (let i = 1; i < PTS.length; i++) {
    const a = PTS[i - 1];
    const b = PTS[i];
    if (year <= b.year) {
      const t = (year - a.year) / (b.year - a.year);
      return a[field] + (b[field] - a[field]) * t;
    }
  }
  return PTS[PTS.length - 1][field];
}

/** Land lost since 1932 (km2, positive number), from the modeled series. Null outside the measured range. */
export function lostSince1932(year) {
  const a = landAt(year, 'modeled');
  return a == null ? null : PTS[0].modeled - a;
}

/** Loss on the last measured date. */
export const LOSS_AT_LAST = PTS[0].modeled - PTS[PTS.length - 1].modeled;

/**
 * Cumulative loss since 1932 for any year on the Recent slider, with its kind.
 *   measured    between 1932 and the last USGS composite (modeled series, interpolated)
 *   projection  after the last composite: a straight line to the CPRA no-action figure, drawn here (schematic)
 * @param {number} year
 * @returns {{lossKm2:number, lossMi2:number, kind:'measured'|'projection'}|null}
 */
export function lossAt(year) {
  if (!Number.isFinite(year) || year < FIRST_YEAR) return null;
  // The slider moves in whole years, and the last USGS date is 2016.1. In that last year,
  // show the USGS end value, with the square miles that USGS prints (2,006), not a conversion.
  if (year >= Math.floor(LAST_YEAR) && year <= LAST_YEAR + 1e-9) {
    const mi2 = LAND_FACTS.find((f) => f.id === 'net_mi2');
    return { lossKm2: LOSS_AT_LAST, lossMi2: mi2 ? Math.abs(mi2.value) : km2ToMi2(LOSS_AT_LAST), kind: 'measured' };
  }
  if (year <= LAST_YEAR) {
    const l = lostSince1932(year);
    return { lossKm2: l, lossMi2: km2ToMi2(l), kind: 'measured' };
  }
  const span = PROJECTION.endYear - LAST_YEAR;
  const t = Math.min(1, (year - LAST_YEAR) / span);
  const l = LOSS_AT_LAST + PROJECTION.lossKm2 * t;
  return { lossKm2: l, lossMi2: km2ToMi2(l), kind: 'projection' };
}

/**
 * Average rate between the two measured dates around a year (km2 per year, negative means loss).
 * Calculated from the table values. Null outside the measured range.
 */
export function rateAt(year) {
  if (!Number.isFinite(year) || year < FIRST_YEAR || year > LAST_YEAR) return null;
  for (let i = 1; i < PTS.length; i++) {
    if (year <= PTS[i].year) {
      const a = PTS[i - 1];
      const b = PTS[i];
      return { perYear: (b.modeled - a.modeled) / (b.year - a.year), from: a.year, to: b.year };
    }
  }
  return null;
}

/** Side of a square (km) with a given area (km2). Used for the area scale model on the map. */
export const squareSide = (km2) => Math.sqrt(Math.max(0, km2));

// ----- deep time -----

/**
 * State of a lobe at a time given as years ago, under one chronology.
 *   hidden     not yet built
 *   active     being built (between start and end)
 *   abandoned  built earlier, now sinking or reworked
 *   nodata     the chronology gives no age for this lobe
 * `possible` is true when the time is inside the "possible" window only (Hijma).
 * @param {{roberts:object|null, hijma:object|null}} lobe
 * @param {number} yearsAgo
 * @param {'roberts'|'hijma'} chron
 */
export function lobeState(lobe, yearsAgo, chron) {
  const r = lobe[chron];
  if (!r) return { state: 'nodata', possible: false };
  if (yearsAgo > r.start) {
    if (r.possStart != null && yearsAgo <= r.possStart) return { state: 'active', possible: true };
    return { state: 'hidden', possible: false };
  }
  if (yearsAgo >= r.end) return { state: 'active', possible: false };
  if (r.possEnd != null && yearsAgo >= r.possEnd) return { state: 'active', possible: true };
  return { state: 'abandoned', possible: false };
}

/** "5,500 to 3,800 years ago", or "400 years ago to now". */
export function rangeText(r) {
  if (!r) return 'no age given';
  const n = (v) => v.toLocaleString('en-US');
  if (r.end === 0) return `${n(r.start)} years ago to now`;
  return `${n(r.start)} to ${n(r.end)} years ago`;
}

/** "Years ago" label for the deep time slider. */
export function agoText(yearsAgo) {
  if (yearsAgo <= 0) return 'Today';
  return `${Math.round(yearsAgo).toLocaleString('en-US')} years ago`;
}

/** Events whose year is on or before `year`. Events earlier than the first slider year are always on. */
export function eventsOn(year) {
  return EVENTS.filter((e) => e.year <= year);
}

// ----- map projection (km) -----

export const MAP_ORIGIN = { lon: -91.25, lat: 29.95 };
const KM_PER_DEG_LAT = 110.574;
const KM_PER_DEG_LON_AT_ORIGIN = 111.320 * Math.cos((MAP_ORIGIN.lat * Math.PI) / 180);

/**
 * Local flat map in kilometers. x grows east, y grows north. Good for this small area only.
 * @param {number} lon degrees
 * @param {number} lat degrees
 * @returns {[number, number]} [x, y] in km from MAP_ORIGIN
 */
export function lonLatToKm(lon, lat) {
  return [(lon - MAP_ORIGIN.lon) * KM_PER_DEG_LON_AT_ORIGIN, (lat - MAP_ORIGIN.lat) * KM_PER_DEG_LAT];
}

// ----- chart helpers -----

/** Round tick values for an axis. */
export function niceTicks(min, max, count = 5) {
  const span = max - min;
  if (!(span > 0)) return [min];
  const raw = span / Math.max(1, count);
  const mag = 10 ** Math.floor(Math.log10(raw));
  const norm = raw / mag;
  const step = (norm <= 1 ? 1 : norm <= 2 ? 2 : norm <= 5 ? 5 : 10) * mag;
  const out = [];
  for (let v = Math.ceil(min / step) * step; v <= max + 1e-9; v += step) out.push(Math.round(v * 1e6) / 1e6);
  return out;
}

/** Share of a lobe's active period that has passed, 0 to 1, from its start and end (years ago) and the slider time. */
export function lobeProgress(range, yearsAgo) {
  if (!range) return 0;
  if (yearsAgo >= range.start) return 0;
  if (yearsAgo <= range.end) return 1;
  return (range.start - yearsAgo) / (range.start - range.end);
}

/** Years since a lobe was left behind (zero while it is active). */
export function yearsSinceEnd(range, yearsAgo) {
  if (!range) return 0;
  return Math.max(0, range.end - yearsAgo);
}

// ----- persistent land loss (hotspots) -----

/** Last date covered by the persistent loss layer. */
export const LOSS_LAYER_END = LOSS_PERIODS[LOSS_PERIODS.length - 1].end;

/**
 * Fade of one loss period at a time. 0 before the period starts, 1 after it ends, a straight ramp inside.
 * The ramp is drawn here: USGS gives only the two image dates around each loss.
 * @param {{start:number,end:number}} period
 * @param {number} year decimal year
 */
export function periodFade(period, year) {
  if (!Number.isFinite(year)) return 0;
  const t = (year - period.start) / (period.end - period.start);
  return t <= 0 ? 0 : t >= 1 ? 1 : t;
}

/** Fade by period number (1 to 19). Period 0 (no loss) is never lost. */
export function fadeByIndex(k, year) {
  if (!k) return 0;
  return periodFade(LOSS_PERIODS[k - 1], year);
}

/**
 * How much of one map cell's persistent loss has happened by a given year.
 * A cell keeps three period numbers (the periods at the 1/6, 1/2 and 5/6 points of its loss). Each carries a third of the loss.
 * @param {number} share loss share of the cell, 0 to 1
 * @param {number} qa period number at 1/6
 * @param {number} qb period number at 1/2
 * @param {number} qc period number at 5/6
 * @param {number} year
 * @returns {number} lost share of the cell, 0 to 1
 */
export function cellLost(share, qa, qb, qc, year) {
  return share * (fadeByIndex(qa, year) + fadeByIndex(qb, year) + fadeByIndex(qc, year)) / 3;
}

/** Land still standing in a cell, as a share of the cell's own persistent loss: 1 means none lost yet. */
export function cellStanding(share, qa, qb, qc, year) {
  return share - cellLost(share, qa, qb, qc, year);
}

/** Persistent land loss up to a year, in km2, from the per-period totals (each period spread evenly between its dates). */
export function persistentLossKm2At(year) {
  let sum = 0;
  for (const p of LOSS_PERIODS) sum += p.lossKm2 * periodFade(p, year);
  return sum;
}

/** The loss period that contains a year, or null before 1932 or after the last image. */
export function lossPeriodAt(year) {
  if (!Number.isFinite(year) || year < LOSS_PERIODS[0].start || year > LOSS_LAYER_END) return null;
  return LOSS_PERIODS.find((p) => year <= p.end) || null;
}

// ----- basins -----

/** Modeled land area of a basin at a year (km2), straight line between USGS dates. Held at the 2016.1 value after that. Null before 1932. */
export function basinLandAt(basin, year, field = 'modeled') {
  if (!Number.isFinite(year) || year < BASIN_DATES[0]) return null;
  const v = basin[field];
  const last = BASIN_DATES.length - 1;
  if (year >= BASIN_DATES[last]) return v[last];
  for (let i = 1; i <= last; i++) {
    if (year <= BASIN_DATES[i]) {
      const t = (year - BASIN_DATES[i - 1]) / (BASIN_DATES[i] - BASIN_DATES[i - 1]);
      return v[i - 1] + (v[i] - v[i - 1]) * t;
    }
  }
  return v[last];
}

/** Share of a basin's 1932 modeled land that is gone at a year (positive is loss, negative is gain). Null before 1932. */
export function basinLossShareAt(basin, year) {
  const a = basinLandAt(basin, year);
  if (a == null) return null;
  return (basin.modeled[0] - a) / basin.modeled[0];
}

export { LOBES, BASINS };
