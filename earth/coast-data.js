// earth/coast-data.js  data for Earth Systems, mode "Louisiana Coast". Pure data, no DOM, no Three.js.
// Rule: every value carries a `source` (a key of SOURCES) and a `trust` label.
//   reference    a number read in a published source (agency report, peer-reviewed paper, official page).
//   approximate  a number from a news report, from a figure label that could not be fully checked,
//                or a value we calculated or drew between two sourced points.
//   schematic    a drawing that shows the idea, not a measured shape or position.
// Where authors disagree the data keeps both ranges. Nothing here comes from memory.
// All sources were read on READ_DATE. Full citations are in earth/SOURCES.md.

export const READ_DATE = '2026-12-15';

export const KM2_PER_MI2 = 2.589988110336;
export const MI2_PER_KM2 = 1 / KM2_PER_MI2;

export const TRUST = {
  reference: {
    label: 'Reference',
    gloss: 'A number read in a published source, such as a USGS report or a peer-reviewed paper.',
  },
  approximate: {
    label: 'Approximate',
    gloss: 'From a news report, from a figure label that could not be fully checked, or calculated or drawn between sourced points.',
  },
  schematic: {
    label: 'Schematic',
    gloss: 'A drawing that shows the idea. The shape and place are not measured.',
  },
};

/** Full citations. `url` is the page that was read. */
export const SOURCES = {
  usgs_sim3381: {
    short: 'USGS SIM 3381',
    title: 'Land area change in coastal Louisiana (1932 to 2016)',
    by: 'Couvillion, B.R., Beck, H., Schoolmaster, D., and Fischer, M.',
    year: 2017,
    kind: 'USGS Scientific Investigations Map 3381, pamphlet',
    url: 'https://pubs.usgs.gov/sim/3381/sim3381_pamphlet.pdf',
  },
  usgs_sim3381_page: {
    short: 'USGS SIM 3381 page',
    title: 'Land area change in coastal Louisiana (1932 to 2016), USGS map page',
    by: 'U.S. Geological Survey',
    year: 2017,
    kind: 'USGS web page',
    url: 'https://www.usgs.gov/maps/land-area-change-coastal-louisiana-1932-2016',
  },
  usgs_news_2017: {
    short: 'USGS news release 2017',
    title: "USGS: Louisiana's rate of coastal wetland loss continues to slow",
    by: 'U.S. Geological Survey',
    year: 2017,
    kind: 'USGS news release, July 12, 2017',
    url: 'https://www.usgs.gov/news/national-news-release/usgs-louisianas-rate-coastal-wetland-loss-continues-slow',
  },
  usgs_ofr_2006_1274: {
    short: 'USGS OFR 2006-1274',
    title: 'Land area changes in coastal Louisiana after the 2005 hurricanes: a series of three maps',
    by: 'Barras, J.A.',
    year: 2006,
    kind: 'USGS Open-File Report 2006-1274',
    url: 'https://pubs.usgs.gov/publication/ofr20061274',
  },
  cpra_exec_2023: {
    short: 'CPRA 2023 Master Plan summary',
    title: "Louisiana's Comprehensive Master Plan for a Sustainable Coast, 2023 Coastal Master Plan, Executive Summary",
    by: 'Coastal Protection and Restoration Authority (CPRA)',
    year: 2023,
    kind: 'State plan, executive summary',
    url: 'https://coastal.la.gov/wp-content/uploads/2023/05/230418_CPRA_Executive-Summary_final.pdf',
  },
  cpra_landscape: {
    short: 'CPRA, a changing landscape',
    title: 'A changing landscape',
    by: 'Coastal Protection and Restoration Authority (CPRA)',
    year: 2023,
    kind: 'CPRA web page',
    url: 'https://coastal.la.gov/whats-at-stake/a-changing-landscape',
  },
  roberts_1997: {
    short: 'Roberts 1997',
    title: 'Dynamic changes of the Holocene Mississippi River delta plain: the delta cycle',
    by: 'Roberts, H.H.',
    year: 1997,
    kind: 'Journal of Coastal Research 13(3), 605-627',
    url: 'https://journals.flvc.org/jcr/article/download/80176/77431',
    alt: 'https://repository.lsu.edu/geo_pubs/1657',
  },
  hijma_2017: {
    short: 'Hijma and others 2017',
    title: 'Late Holocene evolution of a coupled, mud-dominated delta plain-chenier plain system, coastal Louisiana, USA',
    by: 'Hijma, M.P., Shen, Z., Tornqvist, T.E., and Mauz, B.',
    year: 2017,
    kind: 'Earth Surface Dynamics 5, 689-710',
    url: 'https://esurf.copernicus.org/articles/5/689/2017/esurf-5-689-2017.pdf',
  },
  tornqvist_1996: {
    short: 'Tornqvist and others 1996',
    title: 'A revised chronology for Mississippi River subdeltas',
    by: 'Tornqvist, T.E., and nine co-authors',
    year: 1996,
    kind: 'Science 273(5282), 1693-1696',
    url: 'https://doi.org/10.1126/science.273.5282.1693',
  },
  chamberlain_2018: {
    short: 'Chamberlain and others 2018',
    title: 'Anatomy of Mississippi Delta growth and its implications for coastal restoration',
    by: 'Chamberlain, E.L., Tornqvist, T.E., Shen, Z., Mauz, B., and Wallinga, J.',
    year: 2018,
    kind: 'Science Advances 4, eaar4740',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5895445',
  },
  frazier_1967: {
    short: 'Frazier 1967',
    title: 'Recent deltaic deposits of the Mississippi River: their development and chronology',
    by: 'Frazier, D.E.',
    year: 1967,
    kind: 'AAPG Bulletin 51(10), 2164 (abstract only was read)',
    url: 'https://archives.datapages.com/data/bulletns/1965-67/data/pg/0051/0010/2150/2164.htm',
  },
  blum_roberts_2009: {
    short: 'Blum and Roberts 2009',
    title: 'Drowning of the Mississippi Delta due to insufficient sediment supply and global sea-level rise',
    by: 'Blum, M.D., and Roberts, H.H.',
    year: 2009,
    kind: 'Nature Geoscience 2(7), 488-491',
    url: 'https://repository.lsu.edu/geo_pubs/1614',
  },
  blum_roberts_2012: {
    short: 'Blum and Roberts 2012',
    title: 'The Mississippi delta region: past, present, and future',
    by: 'Blum, M.D., and Roberts, H.H.',
    year: 2012,
    kind: 'Annual Review of Earth and Planetary Sciences 40, 655-683',
    url: 'https://repository.lsu.edu/geo_pubs/1596',
  },
  nrc_2006_ch2: {
    short: 'NRC 2006, ch. 2',
    title: "Drawing Louisiana's New Map: Addressing Land Loss in Coastal Louisiana, chapter 2",
    by: 'National Research Council',
    year: 2006,
    kind: 'Book chapter, doi 10.17226/11476',
    url: 'https://uwnxt.nationalacademies.org/read/11476/chapter/4',
  },
  nrc_2006_ch3: {
    short: 'NRC 2006, ch. 3',
    title: "Drawing Louisiana's New Map: Addressing Land Loss in Coastal Louisiana, chapter 3 (causes of loss)",
    by: 'National Research Council',
    year: 2006,
    kind: 'Book chapter, doi 10.17226/11476',
    url: 'https://nap.nationalacademies.org/read/11476/chapter/5',
  },
  usace_mrt: {
    short: 'USACE MR&T levees',
    title: 'Mississippi River and Tributaries (MR&T) levees',
    by: 'U.S. Army Corps of Engineers, Vicksburg District',
    year: null,
    kind: 'Corps document (undated)',
    url: 'https://www.mvk.usace.army.mil/Portals/58/docs/PP/MRL_SEIS/MRT_Levees.pdf',
  },
  stat_1928: {
    short: 'Flood Control Act 1928',
    title: 'An Act for the control of floods on the Mississippi River and its tributaries (chapter 569, approved May 15, 1928)',
    by: '70th U.S. Congress',
    year: 1928,
    kind: 'United States Statutes at Large, vol. 45, p. 534',
    url: 'https://www.govinfo.gov/link/statute/45/534',
  },
  usace_old_river: {
    short: 'USACE Old River brochure',
    title: 'Old River Control Complex brochure',
    by: 'U.S. Army Corps of Engineers, New Orleans District (copy hosted by LSU Law)',
    year: null,
    kind: 'Corps brochure (undated)',
    url: 'https://biotech.law.lsu.edu/blog/OldRiverControlBrochure.pdf',
  },
  nasa_waxlake: {
    short: 'NASA Earth Observatory',
    title: 'World of Change: growing deltas in Atchafalaya Bay',
    by: 'NASA Earth Observatory',
    year: 2017,
    kind: 'NASA web feature (image series 1984-2017)',
    url: 'https://science.nasa.gov/earth/earth-observatory/world-of-change/wax-lake',
  },
  cwppra_bs03a: {
    short: 'CWPPRA fact sheet BS-03a',
    title: 'Caernarvon Freshwater Diversion at Golden Triangle, project fact sheet BS-03a',
    by: 'CWPPRA (lacoast.gov)',
    year: null,
    kind: 'Project fact sheet (undated)',
    url: 'https://www.lacoast.gov/reports/gpfs/BS-03a.pdf',
  },
  usgs_caernarvon: {
    short: 'USGS Caernarvon photo page',
    title: 'Caernarvon Freshwater Diversion structure',
    by: 'U.S. Geological Survey',
    year: null,
    kind: 'USGS image page',
    url: 'https://www.usgs.gov/media/images/caernarvon-freshwater-diversion-structure',
  },
  cpra_caernarvon_plan: {
    short: 'CPRA Caernarvon plan 2024',
    title: 'Caernarvon operational plan 2024',
    by: 'Coastal Protection and Restoration Authority (CPRA)',
    year: 2024,
    kind: 'Operational plan',
    url: 'https://coastal.la.gov/wp-content/uploads/2024/01/Caernarvon-Operational-Plan-2024-Final.pdf',
  },
  cpra_diversion_ops: {
    short: 'CPRA diversion operations',
    title: 'Diversion operations (locations of Caernarvon and Davis Pond)',
    by: 'Coastal Protection and Restoration Authority (CPRA)',
    year: null,
    kind: 'CPRA web page',
    url: 'https://coastal.la.gov/diversion-operations/',
  },
  cpra_dpac_2023: {
    short: 'CPRA Davis Pond 2023',
    title: 'Davis Pond Advisory Commission presentation, 2023',
    by: 'Coastal Protection and Restoration Authority (CPRA)',
    year: 2023,
    kind: 'Presentation',
    url: 'https://coastal.la.gov/wp-content/uploads/2023/12/2023-DPAC-Presentation.pdf',
  },
  cpra_mbsd_end: {
    short: 'CPRA, Mid-Barataria ended',
    title: 'State of Louisiana and Louisiana Trustee Implementation Group announce termination of Mid-Barataria Sediment Diversion',
    by: 'Coastal Protection and Restoration Authority (CPRA)',
    year: 2025,
    kind: 'CPRA news release, July 17, 2025',
    url: 'https://coastal.la.gov/news/state-louisiana-trustee-implementation-group-announce-termination-of-mid-barataria-sediment-diversion/',
  },
  noaa_mbsd_ground: {
    short: 'NOAA, Mid-Barataria groundbreaking',
    title: 'Louisiana breaks ground on Mid-Barataria Sediment Diversion',
    by: 'NOAA Gulf Spill Restoration',
    year: 2023,
    kind: 'NOAA web page, August 2023',
    url: 'https://www.gulfspillrestoration.noaa.gov/2023/08/louisiana-breaks-ground-mid-barataria-sediment-diversion',
  },
  asce_mbsd_2026: {
    short: 'ASCE, Mid-Barataria review',
    title: 'What can engineers learn from canceled Mid-Barataria Sediment Diversion project?',
    by: 'American Society of Civil Engineers, Civil Engineering Source',
    year: 2026,
    kind: 'Trade article, September 24, 2026 (secondary source)',
    url: 'https://www.asce.org/publications-and-news/civil-engineering-source/article/2026/09/24/what-can-engineers-learn-from-canceled-mid-barataria-sediment-diversion-project',
  },
  la_illuminator_2026: {
    short: 'Louisiana Illuminator 2026',
    title: 'Louisiana rethinks how rivers can restore its coast, with lessons from an accident',
    by: 'Louisiana Illuminator',
    year: 2026,
    kind: 'News report, October 17, 2026 (secondary source)',
    url: 'https://lailluminator.com/2026/10/17/river-diversions/',
  },
  natural_earth: {
    short: 'Natural Earth 1:10m land',
    title: 'Natural Earth 1:10m physical vectors, land (version 4.1.0), via the npm package world-atlas 2.0.2',
    by: 'Natural Earth; TopoJSON packaging by Mike Bostock',
    year: 2018,
    kind: 'Public-domain map data',
    url: 'https://www.naturalearthdata.com/downloads/10m-physical-vectors/10m-land/',
  },
  placed_here: {
    short: 'Drawn for this app',
    title: 'Schematic shape drawn for this app from the general layout in the cited maps. Not traced.',
    by: 'Science Lab',
    year: 2026,
    kind: 'Schematic drawing',
    url: null,
  },
};

// ---------------------------------------------------------------------------
// Land area series (USGS SIM 3381, Table 1, coastwide totals, km2).
// `observed` is the land area measured on the date. `modeled` is the USGS trend model.
// USGS says the 2005 and 2008 hurricane years are low outliers in the observed series.
// USGS also says the 2013 to 2016 rise in the observed series is within the standard error
// and is not necessarily a real change. We chart the modeled series as the line and the observed values as dots.
// ---------------------------------------------------------------------------
export const LAND_SERIES = {
  source: 'usgs_sim3381',
  trust: 'reference',
  unit: 'km2',
  note: 'Coastwide land area, coastal Louisiana (study area about 37,780 km2). Dates are decimal years.',
  points: [
    { year: 1932.0, observed: 19543.84, modeled: 19658.05 },
    { year: 1956.0, observed: 18400.01, modeled: 18271.63 },
    { year: 1973.9, observed: 17481.59, modeled: 16897.92 },
    { year: 1985.1, observed: 15501.38, modeled: 15976.75 },
    { year: 1995.7, observed: 15132.18, modeled: 15243.84 },
    { year: 2004.9, observed: 15065.67, modeled: 14808.26 },
    { year: 2006.8, observed: 14524.36, modeled: 14739.97, hurricaneLow: true },
    { year: 2008.8, observed: 14119.96, modeled: 14673.89, hurricaneLow: true },
    { year: 2010.8, observed: 14666.35, modeled: 14612.41 },
    { year: 2013.9, observed: 14737.51, modeled: 14522.81 },
    { year: 2014.8, observed: 14625.29, modeled: 14497.48 },
    { year: 2015.8, observed: 14553.67, modeled: 14469.43 },
    { year: 2016.1, observed: 14710.66, modeled: 14461.03 },
  ],
};

/** Headline numbers from USGS for 1932 to 2016. */
export const LAND_FACTS = [
  { id: 'net_modeled', label: 'Net land change 1932 to 2016, modeled', value: -5197, plusMinus: 443, unit: 'km2', period: '1932 to 2016', source: 'usgs_sim3381', trust: 'reference', note: 'USGS news release gives 2,006 square miles, plus or minus 171.' },
  { id: 'net_observed', label: 'Net land change 1932 to 2016, observed', value: -4833, unit: 'km2', period: '1932 to 2016', source: 'usgs_sim3381_page', trust: 'reference', note: 'Observed values come straight from the image composites. USGS says the 2013 to 2016 rise in the observed series is within the standard error and is not necessarily a real change.' },
  { id: 'net_mi2', label: 'Net land change 1932 to 2016, modeled', value: -2006, plusMinus: 171, unit: 'mi2', period: '1932 to 2016', source: 'usgs_news_2017', trust: 'reference' },
  { id: 'share', label: 'Share of the 1932 land area', value: -25, unit: 'percent', period: '1932 to 2016', source: 'usgs_sim3381', trust: 'reference', note: 'USGS: a decrease of approximately 25 percent of the 1932 land area.' },
  { id: 'peak_rate', label: 'Fastest loss rate', value: -83.5, plusMinus: 11.8, unit: 'km2 per year', period: 'mid 1970s (about 1973 to 1978)', source: 'usgs_sim3381', trust: 'reference', note: 'USGS news release: 32.0 square miles per year.' },
  { id: 'recent_rate', label: 'Recent loss rate (latest in the series)', value: -28.01, plusMinus: 16.37, unit: 'km2 per year', period: 'latest in the series (about 2015)', source: 'usgs_sim3381', trust: 'reference', note: 'USGS news release: 10.8 square miles per year. USGS says this does not mean loss has stopped.' },
  { id: 'football', label: 'Loss pace, as a football field', value: '1 field every 34 minutes (fastest) or every 100 minutes (recent)', unit: '', period: '1932 to 2016', source: 'usgs_news_2017', trust: 'reference' },
  { id: 'last_usgs', label: 'Latest USGS image composite in this series', value: 2016.1, unit: 'year', period: '2016', source: 'usgs_sim3381', trust: 'reference', note: 'The pages read for this module list no later USGS land area series. Later years on the slider have no measurement.' },
];

/**
 * Projection from the CPRA 2023 Coastal Master Plan.
 * CPRA states one number in the pages read: up to another 3,000 square miles of land lost over the next 50 years
 * under the higher environmental scenario, with no new action. The lower scenario value was not found.
 * The path between 2016 and the end is a straight line drawn here. CPRA does not publish that line.
 */
export const PROJECTION = {
  name: 'No action, higher environmental scenario',
  plan: '2023 Coastal Master Plan, future without action',
  lossMi2: 3000,
  lossKm2: 3000 * KM2_PER_MI2,
  isUpTo: true,
  horizonText: 'next 50 years (Year 50 of the plan)',
  endYear: 2070,
  endYearTrust: 'approximate',
  endYearNote: 'The CPRA pages read say "next 50 years" and "Year 50". Year 50 is drawn here at 2070.',
  source: 'cpra_landscape',
  trust: 'reference',
  pathTrust: 'schematic',
  pathNote: 'The line from the last USGS point to the end is a straight line drawn here. CPRA starts from its own land area, not the USGS 2016 value.',
  withPlan: {
    text: 'With the plan built, land built or kept by Year 50: 314 square miles (lower scenario) to 233 square miles (higher scenario).',
    lowerMi2: 314,
    higherMi2: 233,
    source: 'cpra_exec_2023',
    trust: 'reference',
  },
};

// ---------------------------------------------------------------------------
// Delta lobes (deep time). Two published chronologies, kept side by side.
//   roberts: Roberts 1997, Figure 1, years before present as printed.
//   hijma:   Hijma and others 2017, Figure 1, thousands of years before present. The first pair is the stated
//            period of activity. The pair in parentheses is the possible period (our reading of the figure caption).
// Ages use "years ago" (ya). 0 means now.
// The outline `shape` of each lobe is SCHEMATIC. It marks the general area only. It is not traced from any map.
// ---------------------------------------------------------------------------
export const LOBES = [
  {
    id: 'maringouin',
    name: 'Maringouin',
    alsoCalled: 'with Sale-Cypremort',
    color: '#8a6d3b',
    roberts: { start: 7500, end: 5000, source: 'roberts_1997', trust: 'reference' },
    hijma: null,
    ranges: 'Roberts 1997 only. Hijma and others 2017 give no age for this lobe.',
    shape: [[-92.55, 30.55], [-92.05, 30.62], [-91.85, 30.25], [-91.95, 29.85], [-92.2, 29.55], [-92.55, 29.62], [-92.7, 30.05]],
    label: [-92.3, 30.05],
  },
  {
    id: 'teche',
    name: 'Teche',
    color: '#b5702f',
    roberts: { start: 5500, end: 3800, source: 'roberts_1997', trust: 'reference' },
    hijma: { start: 5700, end: 3000, possStart: 6000, possEnd: 1500, source: 'hijma_2017', trust: 'approximate' },
    shape: [[-91.9, 30.2], [-91.55, 30.28], [-91.3, 29.95], [-91.22, 29.52], [-91.45, 29.3], [-91.85, 29.4], [-92.0, 29.72]],
    label: [-91.65, 29.85],
  },
  {
    id: 'st_bernard',
    name: 'St. Bernard',
    color: '#4f7f5a',
    roberts: { start: 4000, end: 2000, source: 'roberts_1997', trust: 'reference' },
    hijma: { start: 3800, end: 1900, possStart: 4000, possEnd: 1700, source: 'hijma_2017', trust: 'approximate' },
    shape: [[-90.1, 30.05], [-89.6, 30.15], [-89.2, 30.0], [-88.95, 29.7], [-89.1, 29.4], [-89.45, 29.4], [-89.75, 29.6], [-90.0, 29.78]],
    label: [-89.45, 29.85],
  },
  {
    id: 'lafourche',
    name: 'Lafourche',
    color: '#3f7ea6',
    roberts: { start: 2500, end: 800, source: 'roberts_1997', trust: 'reference' },
    hijma: { start: 1500, end: 600, possStart: 1700, possEnd: 500, source: 'hijma_2017', trust: 'approximate' },
    shape: [[-91.0, 30.12], [-90.7, 30.15], [-90.25, 29.78], [-89.95, 29.32], [-90.15, 29.02], [-90.55, 29.05], [-90.95, 29.22], [-91.05, 29.65]],
    label: [-90.55, 29.6],
  },
  {
    id: 'plaquemines',
    name: 'Plaquemines and Balize',
    alsoCalled: 'modern, with the bird\'s-foot',
    color: '#8a4f8f',
    roberts: { start: 1000, end: 0, source: 'roberts_1997', trust: 'reference' },
    hijma: { start: 1000, end: 0, possStart: 1400, possEnd: 0, source: 'hijma_2017', trust: 'approximate' },
    shape: [[-89.9, 29.85], [-89.6, 29.88], [-89.2, 29.58], [-89.0, 29.25], [-89.15, 28.95], [-89.42, 29.0], [-89.68, 29.25], [-89.87, 29.55]],
    label: [-89.35, 29.55],
  },
  {
    id: 'atchafalaya',
    name: 'Atchafalaya and Wax Lake',
    color: '#c0392b',
    roberts: { start: 400, end: 0, source: 'roberts_1997', trust: 'reference' },
    hijma: { start: 300, end: 0, possStart: 500, possEnd: 0, source: 'hijma_2017', trust: 'approximate' },
    shape: [[-91.58, 29.72], [-91.25, 29.72], [-91.12, 29.45], [-91.4, 29.28], [-91.62, 29.45]],
    label: [-91.35, 29.55],
  },
];

export const CHRONOLOGIES = [
  { id: 'roberts', label: 'Roberts 1997', source: 'roberts_1997' },
  { id: 'hijma', label: 'Hijma 2017', source: 'hijma_2017' },
];

export const DEEP = {
  oldest: 7500,
  newest: 0,
  facts: [
    { id: 'delta_age', label: 'Time since the sea reached its present height', value: 'about 7,000', unit: 'years ago', source: 'nrc_2006_ch2', trust: 'reference', note: 'NRC 2006, citing Draut and others 2005: since sea level reached its present postglacial maximum about 7,000 years ago, six major lobes existed, including an Atchafalaya lobe that is just starting.' },
    { id: 'cycle', label: 'Time between major delta-building events', value: '1,000 to 2,000', unit: 'years', source: 'roberts_1997', trust: 'reference', note: 'Roberts 1997 gives 1-2 thousand years, and about 30,000 km2 covered by the six complexes.' },
    { id: 'old_dates', label: 'Why two chronologies', value: 'Dates differ by up to 2,000 carbon-14 years', unit: '', source: 'tornqvist_1996', trust: 'reference', note: 'Tornqvist and others 1996 found radiocarbon ages that differ from the earlier ages (Frazier 1967) by up to 2000 carbon-14 years. Hijma and others 2017 say the subdelta chronology is still largely based on 1960s work, with later revisions.' },
  ],
  note: 'The shapes are schematic. They show the general area of each lobe, not its edge. The lobes overlap on purpose, as the real ones do in part.',
};

// ---------------------------------------------------------------------------
// Rivers and places (schematic positions, [longitude, latitude]).
// ---------------------------------------------------------------------------
export const RIVERS = {
  trust: 'schematic',
  source: 'placed_here',
  mississippi: [[-91.6, 31.0], [-91.4, 30.8], [-91.25, 30.58], [-91.19, 30.45], [-91.05, 30.25], [-90.99, 30.1], [-90.7, 30.05], [-90.45, 30.0], [-90.25, 29.96], [-90.07, 29.95], [-89.95, 29.9], [-89.8, 29.78], [-89.6, 29.6], [-89.45, 29.4], [-89.35, 29.28], [-89.25, 29.15]],
  atchafalaya: [[-91.6, 31.0], [-91.66, 30.7], [-91.75, 30.4], [-91.66, 30.1], [-91.56, 29.85], [-91.42, 29.62], [-91.35, 29.45]],
  waxLakeOutlet: [[-91.52, 29.8], [-91.47, 29.65], [-91.43, 29.5]],
};

// ---------------------------------------------------------------------------
// Events. `year` is when the marker turns on in the Recent view.
// `pos` is a schematic place on the map, [longitude, latitude].
// `numbers` lists each sourced number. Each has its own source and trust label.
// ---------------------------------------------------------------------------
export const EVENTS = [
  {
    id: 'flood1927',
    year: 1927,
    title: '1927 flood and the levee system',
    when: '1927; the Flood Control Act of May 15, 1928',
    what: 'The 1927 flood broke the levees in many places. Congress then adopted a valley-wide flood control project with higher and stronger levees. The levees keep the river in its channel. They also keep its sediment out of the marsh.',
    numbers: [
      { label: 'Valley under water by late April 1927', value: 'nearly 23,000', unit: 'square miles', source: 'usace_mrt', trust: 'reference' },
      { label: 'Major crevasses on federal levees', value: 17, unit: '', source: 'usace_mrt', trust: 'reference' },
      { label: 'Authorized by the 1928 act', value: '$325,000,000', unit: 'from Head of Passes to Cape Girardeau, Missouri', source: 'stat_1928', trust: 'reference' },
      { label: 'Levees and floodwalls in the MR&T system', value: 3787, unit: 'miles (nearly 2,216 on the main river)', source: 'usace_mrt', trust: 'reference' },
    ],
    effect: 'NRC 2006: after 1927, higher levees and the Bonnet Carre Spillway "eliminated most crevasses above the Head of Passes."',
    effectSource: 'nrc_2006_ch2',
    pos: [-91.0, 30.15],
    posNote: 'The marker sits on the river. The flood and the levees cover the whole valley.',
    sources: ['usace_mrt', 'stat_1928', 'nrc_2006_ch2'],
    trust: 'reference',
  },
  {
    id: 'waxlake_outlet',
    year: 1941,
    title: 'Wax Lake Outlet',
    when: '1941 (NASA) or 1942 (USGS)',
    what: 'The Army Corps dug the Wax Lake Outlet to lower flood levels at Morgan City. Sediment later built a new delta at its mouth.',
    numbers: [
      { label: 'Opened', value: '1941 or 1942', unit: 'NASA says 1941. USGS says 1942.', source: 'nasa_waxlake', trust: 'reference', alsoSource: 'usgs_sim3381' },
    ],
    pos: [-91.47, 29.65],
    sources: ['nasa_waxlake', 'usgs_sim3381'],
    trust: 'reference',
  },
  {
    id: 'old_river',
    year: 1963,
    title: 'Old River Control Structure',
    when: 'Authorized September 3, 1954. Complex finished 1962 (USACE); 1963 (NRC).',
    what: 'The Corps built a control complex at Old River to manage how much flow goes down the Atchafalaya. The original design aimed at about 30 percent of the combined Red and Mississippi flow.',
    numbers: [
      { label: 'Authorized', value: 'September 3, 1954', unit: '', source: 'usace_old_river', trust: 'reference' },
      { label: 'Complex finished', value: '1962 (USACE brochure) or 1963 (NRC)', unit: 'the navigation lock was completed in 1963', source: 'usace_old_river', trust: 'reference', alsoSource: 'nrc_2006_ch2' },
      { label: 'Flow sent down the Atchafalaya', value: 'about 30', unit: 'percent of combined Red and Mississippi flow (design split 70 to 30)', source: 'usace_old_river', trust: 'reference' },
      { label: 'Auxiliary Structure completed', value: 'December 1986', unit: '', source: 'usace_old_river', trust: 'reference' },
    ],
    pos: [-91.6, 31.0],
    sources: ['usace_old_river', 'nrc_2006_ch2'],
    trust: 'reference',
  },
  {
    id: 'atchafalaya_delta',
    year: 1973,
    title: 'Wax Lake and Atchafalaya deltas growing',
    when: 'New land first appeared in 1973, after a severe flood',
    what: 'These two deltas gain land where the river still meets open water. They are the clearest case of the delta cycle working today.',
    numbers: [
      { label: 'Both deltas, land gained per year (LSU estimate)', value: 2.8, unit: 'km2 per year (about 1 square mile)', source: 'nasa_waxlake', trust: 'reference' },
      { label: 'Gain between 1989 and 1995', value: 34, unit: 'km2 (13 square miles)', source: 'nasa_waxlake', trust: 'reference' },
      { label: 'Atchafalaya Delta Basin, observed 1932 to 2016', value: '+16 (+3%)', unit: 'km2; modeled +51, plus or minus 39 (+9%)', source: 'usgs_sim3381', trust: 'reference' },
    ],
    pos: [-91.37, 29.48],
    sources: ['nasa_waxlake', 'usgs_sim3381'],
    trust: 'reference',
  },
  {
    id: 'caernarvon',
    year: 1991,
    title: 'Caernarvon diversion',
    when: 'In operation since 1991 (CWPPRA) or 1992 (USGS)',
    what: 'A structure on the left bank near Braithwaite, at river mile 81.5, sends river water toward the head of the Breton Sound estuary.',
    numbers: [
      { label: 'Maximum discharge', value: '8,000', unit: 'cubic feet per second', source: 'cwppra_bs03a', trust: 'reference' },
      { label: 'Operating limit in the 2024 plan', value: '7,500', unit: 'cubic feet per second', source: 'cpra_caernarvon_plan', trust: 'reference' },
      { label: 'In operation', value: '1991 or 1992', unit: 'CWPPRA says 1991. USGS says 1992.', source: 'cwppra_bs03a', trust: 'reference', alsoSource: 'usgs_caernarvon' },
    ],
    pos: [-89.93, 29.87],
    sources: ['cwppra_bs03a', 'cpra_caernarvon_plan', 'usgs_caernarvon'],
    trust: 'reference',
  },
  {
    id: 'davis_pond',
    year: 2002,
    title: 'Davis Pond diversion',
    when: 'Operations began in 2002',
    what: 'A structure on the west bank near Luling, at river mile 118.4, lets river water flow out of the river.',
    numbers: [
      { label: 'Maximum discharge', value: '10,650', unit: 'cubic feet per second', source: 'cpra_dpac_2023', trust: 'reference' },
      { label: 'Operations began', value: 2002, unit: 'fully operational 2009 after changes', source: 'cpra_dpac_2023', trust: 'reference' },
    ],
    pos: [-90.38, 29.92],
    sources: ['cpra_dpac_2023', 'cpra_diversion_ops'],
    trust: 'reference',
  },
  {
    id: 'katrina_rita',
    year: 2005,
    title: 'Hurricanes Katrina and Rita',
    when: '2005',
    what: 'Between 2004 and 2005, two storms turned a large area of marsh into open water. Some of it may grow back. The USGS report says it is too soon to know how much is permanent.',
    numbers: [
      { label: 'Land turned to water, 2004 to 2005 (preliminary)', value: 217, unit: 'square miles (562.03 km2)', source: 'usgs_ofr_2006_1274', trust: 'reference' },
    ],
    effect: 'USGS SIM 3381 marks the 2005 and 2008 hurricane years as low outliers in the land area series.',
    effectSource: 'usgs_sim3381',
    pos: [-89.75, 29.55],
    posNote: 'The marker is a stand-in. The loss spread across the whole coast.',
    sources: ['usgs_ofr_2006_1274', 'usgs_sim3381'],
    trust: 'reference',
  },
  {
    id: 'mid_barataria',
    year: 2023,
    title: 'Mid-Barataria Sediment Diversion',
    when: 'Groundbreaking August 10, 2023. Terminated July 17, 2025.',
    status: 'Terminated',
    what: 'This was a planned sediment diversion: an intake on the river to send river water and sediment toward the Barataria Basin marsh. Louisiana and the trustees ended it in July 2025. CPRA says it was no longer viable because of costs, permitting concerns, and litigation. CPRA is moving to reinstate a smaller project, the Medium Diversion at Myrtle Grove with Dedicated Dredging.',
    numbers: [
      { label: 'Status', value: 'Terminated', unit: 'July 17, 2025', source: 'cpra_mbsd_end', trust: 'reference' },
      { label: 'Authorized budget after termination', value: '$618.52 million', unit: 'down from $2.26 billion; reflects funds already disbursed', source: 'cpra_mbsd_end', trust: 'reference' },
      { label: 'Total project cost before termination', value: '$2.92 billion', unit: '', source: 'noaa_mbsd_ground', trust: 'reference' },
      { label: 'Planned land (NOAA)', value: 'over 13,000', unit: 'acres of wetland habitat over 50 years', source: 'noaa_mbsd_ground', trust: 'reference' },
      { label: 'Planned capacity', value: 'up to 75,000', unit: 'cubic feet per second', source: 'asce_mbsd_2026', trust: 'approximate' },
      { label: 'Myrtle Grove replacement, as reported in October 2026', value: 'up to 15,000', unit: 'cubic feet per second; timeline and budget unclear', source: 'la_illuminator_2026', trust: 'approximate' },
    ],
    pos: [-89.97, 29.62],
    posNote: 'Approximate site on the west bank of the river.',
    sources: ['cpra_mbsd_end', 'noaa_mbsd_ground', 'asce_mbsd_2026', 'la_illuminator_2026'],
    trust: 'reference',
  },
];

// ---------------------------------------------------------------------------
// Why the land is lost. Each claim has one citation. NRC 2006 says the role of each cause
// "varies with location and time and is not well quantified", so no share of loss is given per cause.
// ---------------------------------------------------------------------------
export const CAUSES_NOTE = {
  text: 'No one cause explains all of the loss. The National Research Council says the role of each cause varies with place and time and is not well quantified. This module gives no split by cause.',
  source: 'nrc_2006_ch3',
  trust: 'reference',
};

export const CAUSES = [
  {
    id: 'sediment',
    title: 'Levees and dams cut off the sediment',
    claims: [
      { text: 'Levees channel the river so that much of its sediment goes to deep water.', source: 'nrc_2006_ch3', trust: 'reference' },
      { text: 'Crevasse splays, the spreads of sediment from river breaks, averaged 650 square miles (1,683 km2), with as many as 20 active during 1750 to 1927. Levees stopped most of them.', source: 'nrc_2006_ch2', trust: 'reference' },
      { text: 'Suspended sediment in the lower river fell by more than 80 percent from 1851 to 1982.', source: 'nrc_2006_ch3', trust: 'reference' },
      { text: 'Dams on the river system have cut the sediment load by about half.', source: 'blum_roberts_2009', trust: 'reference' },
    ],
  },
  {
    id: 'subsidence',
    title: 'The ground sinks',
    claims: [
      { text: 'NRC reports an average subsidence of 0.25 cm a year (0.1 inch), a yearly volume deficit of 75 million cubic meters.', source: 'nrc_2006_ch3', trust: 'reference' },
      { text: 'Pumping oil and gas from below the marsh may also add to the sinking.', source: 'nrc_2006_ch3', trust: 'reference' },
    ],
  },
  {
    id: 'canals',
    title: 'Canals cut the marsh',
    claims: [
      { text: 'Thousands of miles of canals have been cut through the marsh for oil, gas, and navigation.', source: 'nrc_2006_ch3', trust: 'reference' },
      { text: 'The Mississippi River Gulf Outlet alone has been tied to a land loss of more than 31.3 square miles (81 km2).', source: 'nrc_2006_ch3', trust: 'reference' },
    ],
  },
  {
    id: 'sealevel',
    title: 'The sea rises',
    claims: [
      { text: 'Sea level is rising much faster now than when the delta plain was built. Blum and Roberts conclude that significant drowning is inevitable.', source: 'blum_roberts_2009', trust: 'reference' },
    ],
  },
  {
    id: 'storms',
    title: 'Storms strip the marsh',
    claims: [
      { text: 'Katrina and Rita turned an estimated 217 square miles of land to water between 2004 and 2005. The figure is preliminary.', source: 'usgs_ofr_2006_1274', trust: 'reference' },
      { text: 'USGS names the lack of major storms in the past 8 years as the most notable factor in the recent slow-down, and warns that a major hurricane could change the trend.', source: 'usgs_sim3381_page', trust: 'reference' },
    ],
  },
];

// ---------------------------------------------------------------------------
// Things we looked for and could not verify. They stay off the screen.
// ---------------------------------------------------------------------------
export const NOT_VERIFIED = [
  'CPRA 2023 future-without-action land loss for the lower environmental scenario (only the "up to 3,000 square miles" higher-scenario figure was found).',
  'The calendar year of "Year 50" in the 2023 Master Plan (the pages read say "next 50 years").',
  'Any USGS land area measurement after the 2016 composite.',
  'Per-lobe ages in Frazier 1967 (only the abstract was available) and in Blum and Roberts 2012 (the page read has no lobe ages).',
  'Which numbers in Hijma and others 2017 Figure 1 are bold and which are italic. The first pair is read as the stated period.',
  'Wax Lake Delta land area by year (only rates and the 1989 to 1995 gain were found).',
  'Real shapes of old shorelines and lobes (no reachable GIS data).',
];
