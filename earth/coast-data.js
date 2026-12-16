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
  usgs_persistent: {
    short: 'USGS persistent land change data',
    title: 'Land area change in Coastal Louisiana (1932 to 2016): persistent land change spatial data (raster, 15 m cells)',
    by: 'Couvillion, B.R., Beck, H., Schoolmaster, D., and Fischer, M.',
    year: 2018,
    kind: 'USGS data release, doi 10.5066/F74B30JM (ScienceBase)',
    url: 'https://www.sciencebase.gov/catalog/item/5a67a8cde4b06e28e9c57150',
  },
  noaa_crm: {
    short: 'NOAA Coastal Relief Model',
    title: 'Coastal Relief Models (CRMs), Volume 4 (Central Gulf) and Volume 5 (Western Gulf), 2023, 1 arc-second',
    by: 'NOAA National Centers for Environmental Information (NCEI)',
    year: 2023,
    kind: 'Elevation and sea-floor model, doi 10.25921/5ZN5-KN44. Not for navigation.',
    url: 'https://www.ncei.noaa.gov/products/coastal-relief-model',
  },
  natural_earth_rivers: {
    short: 'Natural Earth 1:10m rivers',
    title: 'Natural Earth 1:10m rivers and lake centerlines, with the North America supplement (version 5.1.2)',
    by: 'Natural Earth',
    year: 2022,
    kind: 'Public-domain map data',
    url: 'https://www.naturalearthdata.com/downloads/10m-physical-vectors/10m-rivers-lake-centerlines/',
  },
  census_gazetteer: {
    short: 'Census Gazetteer 2023',
    title: '2023 U.S. Gazetteer Files, Places (internal point of each place)',
    by: 'U.S. Census Bureau',
    year: 2023,
    kind: 'Census Bureau data file',
    url: 'https://www.census.gov/geographies/reference-files/time-series/geo/gazetteer-files.html',
  },
  wikipedia_nola: {
    short: 'Wikipedia, New Orleans',
    title: 'New Orleans (page summary, coordinates of the city center)',
    by: 'Wikipedia contributors',
    year: 2026,
    kind: 'Encyclopedia page (secondary source)',
    url: 'https://en.wikipedia.org/wiki/New_Orleans',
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
// Sediment flow paths (deep time). SCHEMATIC. Real river centerlines (Natural Earth, Reference) live in coast-rivers.js.
// Each lobe gets one path: follow a real river from its head to the point `via`, then a hand-drawn reach to `to`, a point inside the lobe.
// `river` is 'mississippi' (the main river line) or 'atchafalaya'. The paths show where the sediment goes, not where a past river ran.
// ---------------------------------------------------------------------------
export const FLOW_PATHS = {
  trust: 'schematic',
  source: 'placed_here',
  note: 'The flow paths are drawn for this app. Each one follows a modern river line, then a hand-drawn reach into the lobe. They show where the sediment settles, not where an old river ran.',
  byLobe: {
    maringouin: { river: 'mississippi', via: [-91.6, 31.19], to: [-92.25, 30.05] },
    teche: { river: 'mississippi', via: [-91.19, 30.45], to: [-91.65, 29.85] },
    st_bernard: { river: 'mississippi', via: [-90.07, 29.95], to: [-89.45, 29.85] },
    lafourche: { river: 'mississippi', via: [-91.0, 30.1], to: [-90.55, 29.6] },
    plaquemines: { river: 'mississippi', via: [-89.41, 28.94], to: [-89.3, 29.2] },
    atchafalaya: { river: 'atchafalaya', via: [-91.22, 29.73], to: [-91.35, 29.5] },
  },
};

// ---------------------------------------------------------------------------
// Relief (NOAA Coastal Relief Model, averaged to 0.0125 degree cells; the grid is in coast-dem.js).
// Approximate: the values are real, but they are averaged here and the marsh relief is smaller than the cell detail.
// ---------------------------------------------------------------------------
export const RELIEF = {
  source: 'noaa_crm',
  trust: 'approximate',
  cellDeg: 0.0125,
  cellText: 'about 1.2 km by 1.4 km',
  sourceCellText: '1 arc-second (about 30 m)',
  datum: 'EGM 2008 (a geoid model, close to mean sea level)',
  depthContoursM: [5, 10, 20, 50, 100, 200, 500, 1000],
  heightContoursM: [5, 10, 20, 50, 100],
  depthLabelsM: [10, 50, 200, 1000],
  heightLabelsM: [20, 100],
  note: 'Land height and sea-floor depth come from the NOAA Coastal Relief Model, averaged to cells of about 1.2 km. Contour lines are drawn from that averaged grid. Relief on the 3D map is exaggerated and squeezed so that low marsh and the shelf can be seen. Not for navigation.',
  exaggerationNote: 'The vertical scale is exaggerated and not linear. Use the contour labels for depth and height, not the height of the surface.',
};

// ---------------------------------------------------------------------------
// Persistent land loss (USGS persistent change raster, 15 m cells, resampled to 0.0025 degree cells in earth/loss-q.png and loss-s.png).
// Loss is the last date a cell changed from land to water and stayed water. The raster shows persistent change only,
// so it is not a map of land and water on any one date. Period dates are the USGS image dates (Table 1 of SIM 3381).
// `lossKm2` and `gainKm2` per period were calculated from the raster for the map box (Approximate).
// ---------------------------------------------------------------------------
export const LOSS_LAYER = {
  source: 'usgs_persistent',
  trust: 'approximate',
  cellDeg: 0.0025,
  nx: 2360,
  ny: 1000,
  files: { q: 'loss-q.png', s: 'loss-s.png' },
  totalLossKm2: 5010.9,
  totalGainKm2: 325.5,
  noteTrust: 'approximate',
  note: 'Persistent loss only: land that became water and stayed water through 2015. It is not a map of land on one date. Drawn here in cells of about 250 m.',
  fadeNote: 'USGS gives the two image dates around each loss, not the day. Inside a period, each cell fades in evenly between the two dates. That spread is drawn here.',
  fadeTrust: 'schematic',
  lastPeriodNote: 'The last period, 2014 to 2015, has only one ending image, so some of that loss may be temporary.',
};

export const LOSS_PERIODS = [
  { k: 1, label: '1932 to 1956', start: 1932.0, end: 1956.0, lossKm2: 715.5, gainKm2: 42.7 },
  { k: 2, label: '1956 to 1973', start: 1956.0, end: 1973.9, lossKm2: 818.3, gainKm2: 16.0 },
  { k: 3, label: '1973 to 1975', start: 1973.9, end: 1975.7, lossKm2: 430.9, gainKm2: 7.3 },
  { k: 4, label: '1975 to 1977', start: 1975.7, end: 1977.4, lossKm2: 324.0, gainKm2: 10.6 },
  { k: 5, label: '1977 to 1985', start: 1977.4, end: 1985.1, lossKm2: 299.0, gainKm2: 17.3 },
  { k: 6, label: '1985 to 1988', start: 1985.1, end: 1988.1, lossKm2: 154.4, gainKm2: 8.2 },
  { k: 7, label: '1988 to 1990', start: 1988.1, end: 1990.8, lossKm2: 195.9, gainKm2: 8.3 },
  { k: 8, label: '1990 to 1995', start: 1990.8, end: 1995.7, lossKm2: 208.3, gainKm2: 15.4 },
  { k: 9, label: '1995 to 1998', start: 1995.7, end: 1998.2, lossKm2: 142.3, gainKm2: 10.0 },
  { k: 10, label: '1998 to 1999', start: 1998.2, end: 1999.9, lossKm2: 136.2, gainKm2: 21.3 },
  { k: 11, label: '1999 to 2002', start: 1999.9, end: 2002.2, lossKm2: 78.0, gainKm2: 8.3 },
  { k: 12, label: '2002 to 2004', start: 2002.2, end: 2004.9, lossKm2: 81.8, gainKm2: 11.2 },
  { k: 13, label: '2004 to 2006', start: 2004.9, end: 2006.8, lossKm2: 275.8, gainKm2: 14.8 },
  { k: 14, label: '2006 to 2008', start: 2006.8, end: 2008.8, lossKm2: 185.6, gainKm2: 16.1 },
  { k: 15, label: '2008 to 2009', start: 2008.8, end: 2009.8, lossKm2: 134.9, gainKm2: 23.8 },
  { k: 16, label: '2009 to 2010', start: 2009.8, end: 2010.8, lossKm2: 51.1, gainKm2: 19.2 },
  { k: 17, label: '2010 to 2013', start: 2010.8, end: 2013.9, lossKm2: 483.1, gainKm2: 54.6 },
  { k: 18, label: '2013 to 2014', start: 2013.9, end: 2014.8, lossKm2: 84.8, gainKm2: 7.3 },
  { k: 19, label: '2014 to 2015', start: 2014.8, end: 2015.8, lossKm2: 211.0, gainKm2: 13.3 },
].map((p) => ({ ...p, source: 'usgs_persistent', trust: 'approximate' }));

// ---------------------------------------------------------------------------
// Basins (USGS SIM 3381, Table 1, modeled and observed land area by hydrologic basin, km2).
// The nine basins do not add up to the coastwide model, because USGS fitted each series on its own.
// `net` repeats the numbers printed in the text of SIM 3381. `labelPos` is where the name is written on the map: SCHEMATIC.
// ---------------------------------------------------------------------------
export const BASIN_NOTE = {
  text: 'USGS fitted a separate model for each basin, so the nine basin series do not add up to the coastwide series.',
  labelNote: 'The basin names are written in a general place. USGS basin boundaries are not drawn.',
  source: 'usgs_sim3381',
  trust: 'reference',
  labelTrust: 'schematic',
};
export const BASIN_DATES = [1932.0, 1956.0, 1973.9, 1975.7, 1977.4, 1985.1, 1988.1, 1990.8, 1995.7, 1998.2, 1999.9, 2002.2, 2004.9, 2006.8, 2008.8, 2009.8, 2010.8, 2013.9, 2014.8, 2015.8, 2016.1];

export const BASINS = [
  {
    id: 'terrebonne', name: 'Terrebonne', labelPos: [-90.85, 29.35],
    net: { observedKm2: -1302, modeledKm2: -1352, plusMinusKm2: 136, observedPct: -29, modeledPct: -30 },
    modeled: [4490.11, 4246.20, 3883.05, 3838.01, 3794.44, 3593.55, 3518.61, 3455.23, 3353.72, 3309.97, 3283.62, 3252.32, 3221.54, 3203.29, 3186.61, 3179.07, 3171.96, 3151.80, 3146.25, 3140.14, 3138.31],
    observed: [4471.55, 4191.70, 4139.91, 3961.86, 3615.95, 3433.10, 3609.35, 3425.47, 3271.51, 3281.10, 3291.05, 3351.74, 3245.28, 3215.95, 3119.94, 3119.51, 3161.68, 3213.18, 3139.95, 3142.53, 3169.56],
    source: 'usgs_sim3381', trust: 'reference',
  },
  {
    id: 'barataria', name: 'Barataria', labelPos: [-90.1, 29.55],
    net: { observedKm2: -1120, modeledKm2: -1177, plusMinusKm2: 106, observedPct: -29, modeledPct: -31 },
    modeled: [3837.59, 3629.09, 3323.22, 3282.24, 3241.84, 3047.84, 2973.17, 2909.55, 2808.59, 2766.69, 2742.54, 2715.65, 2692.30, 2680.72, 2672.25, 2669.21, 2666.83, 2662.38, 2661.55, 2660.72, 2660.48],
    observed: [3832.61, 3580.92, 3468.16, 3172.13, 3361.50, 2977.82, 3031.61, 2859.62, 2659.18, 2829.30, 2734.30, 2802.67, 2715.75, 2683.07, 2632.37, 2618.09, 2652.65, 2656.36, 2656.79, 2679.08, 2712.53],
    source: 'usgs_sim3381', trust: 'reference',
  },
  {
    id: 'calcasieu_sabine', name: 'Calcasieu-Sabine', labelPos: [-93.35, 30.05],
    net: { observedKm2: -517, modeledKm2: -578, plusMinusKm2: 100, observedPct: -24, modeledPct: -27 },
    modeled: [2160.27, 1929.75, 1758.19, 1743.12, 1729.53, 1676.63, 1660.18, 1647.40, 1628.64, 1620.92, 1616.24, 1610.50, 1604.42, 1600.42, 1596.37, 1594.38, 1592.40, 1586.31, 1584.55, 1582.59, 1582.01],
    observed: [2136.71, 2099.23, 1790.73, 1807.18, 1533.22, 1593.98, 1648.17, 1707.41, 1650.64, 1544.00, 1669.00, 1631.37, 1693.97, 1619.11, 1502.79, 1473.35, 1583.57, 1605.89, 1622.24, 1621.26, 1619.01],
    source: 'usgs_sim3381', trust: 'reference',
  },
  {
    id: 'mermentau', name: 'Mermentau', labelPos: [-92.55, 30.0],
    net: { observedKm2: -488, modeledKm2: -500, plusMinusKm2: 90, observedPct: -20, modeledPct: -20 },
    modeled: [2464.65, 2321.90, 2215.43, 2204.73, 2194.62, 2148.82, 2130.98, 2114.92, 2085.77, 2070.90, 2060.79, 2047.11, 2031.05, 2019.75, 2007.86, 2001.91, 1995.96, 1977.52, 1972.17, 1966.22, 1964.44],
    observed: [2481.92, 2379.63, 2302.35, 2338.63, 2071.71, 2021.58, 2035.11, 2164.47, 2200.89, 1911.53, 2160.14, 2023.27, 2114.67, 1894.03, 1884.73, 1893.36, 2080.01, 2033.72, 2077.78, 1996.29, 1993.69],
    source: 'usgs_sim3381', trust: 'reference',
  },
  {
    id: 'pontchartrain', name: 'Pontchartrain', labelPos: [-90.0, 30.35],
    net: { observedKm2: -472, modeledKm2: -529, plusMinusKm2: 30, observedPct: -17, modeledPct: -18 },
    modeled: [2873.36, 2722.32, 2609.67, 2598.35, 2587.65, 2539.19, 2520.31, 2503.32, 2472.48, 2456.75, 2446.05, 2431.58, 2414.59, 2402.63, 2390.04, 2383.75, 2377.46, 2357.95, 2352.28, 2345.99, 2344.10],
    observed: [2862.43, 2689.07, 2666.67, 2587.61, 2573.73, 2536.17, 2567.17, 2514.53, 2420.37, 2491.55, 2452.49, 2446.46, 2426.08, 2362.91, 2333.54, 2339.36, 2359.36, 2364.85, 2366.89, 2364.48, 2390.08],
    source: 'usgs_sim3381', trust: 'reference',
  },
  {
    id: 'breton_sound', name: 'Breton Sound', labelPos: [-89.55, 29.78],
    net: { observedKm2: -426, modeledKm2: -489, plusMinusKm2: 49, observedPct: -38, modeledPct: -43 },
    modeled: [1125.39, 1025.31, 937.85, 927.70, 917.81, 869.40, 849.00, 829.96, 794.04, 775.19, 762.23, 744.55, 723.65, 708.89, 693.33, 685.55, 677.77, 653.65, 646.65, 638.87, 636.54],
    observed: [1107.56, 974.02, 1023.26, 900.69, 923.31, 864.71, 880.24, 810.68, 756.71, 811.51, 777.68, 788.86, 766.29, 684.02, 622.62, 628.07, 656.31, 647.23, 652.70, 646.26, 682.01],
    source: 'usgs_sim3381', trust: 'reference',
  },
  {
    id: 'mississippi_delta', name: 'Mississippi River Delta', labelPos: [-89.2, 29.1],
    net: { observedKm2: -375, modeledKm2: -401, plusMinusKm2: 75, observedPct: -55, modeledPct: -57 },
    modeled: [702.35, 486.15, 335.04, 326.14, 319.42, 308.05, 310.59, 315.08, 325.11, 329.39, 331.41, 332.60, 331.41, 328.83, 324.63, 322.02, 319.11, 308.79, 305.57, 301.96, 300.87],
    observed: [678.75, 626.31, 208.08, 244.16, 359.27, 315.01, 334.27, 357.39, 354.60, 295.37, 393.70, 346.00, 308.25, 274.49, 294.57, 281.50, 357.50, 306.83, 324.68, 315.79, 303.98],
    source: 'usgs_sim3381', trust: 'reference',
  },
  {
    id: 'teche_vermilion', name: 'Teche-Vermilion', labelPos: [-91.9, 30.0],
    net: { observedKm2: -149, modeledKm2: -174, plusMinusKm2: 37, observedPct: -10, modeledPct: -12 },
    modeled: [1419.80, 1377.98, 1329.91, 1323.47, 1317.09, 1286.24, 1274.44, 1264.54, 1249.57, 1243.95, 1241.04, 1238.35, 1236.97, 1237.05, 1237.96, 1238.67, 1239.54, 1242.86, 1243.94, 1245.14, 1245.51],
    observed: [1421.74, 1347.43, 1372.11, 1367.83, 1295.86, 1275.20, 1262.45, 1237.77, 1235.07, 1255.36, 1267.35, 1258.42, 1228.45, 1236.53, 1203.24, 1219.41, 1221.36, 1289.79, 1232.92, 1234.85, 1272.90],
    source: 'usgs_sim3381', trust: 'reference',
  },
  {
    id: 'atchafalaya_delta', name: 'Atchafalaya Delta', labelPos: [-91.5, 29.58],
    net: { observedKm2: 16, modeledKm2: 51, plusMinusKm2: 39, observedPct: 3, modeledPct: 9 },
    modeled: [521.57, 514.08, 516.82, 517.82, 518.92, 525.67, 529.06, 532.43, 539.23, 542.97, 545.60, 549.23, 553.59, 556.70, 559.99, 561.65, 563.30, 568.45, 569.94, 571.60, 572.10],
    observed: [550.58, 511.70, 510.33, 545.24, 493.43, 483.82, 533.26, 515.21, 583.21, 468.64, 598.89, 548.25, 566.94, 554.23, 526.17, 568.12, 593.91, 619.64, 551.35, 553.12, 566.90],
    source: 'usgs_sim3381', trust: 'reference',
  },
];

// ---------------------------------------------------------------------------
// Places on the atlas. Cities are Reference (a published coordinate for the place). Water and land names are placed by hand: SCHEMATIC.
// ---------------------------------------------------------------------------
export const CITIES = [
  { id: 'baton_rouge', name: 'Baton Rouge', pos: [-91.133, 30.44], source: 'census_gazetteer', trust: 'reference' },
  { id: 'new_orleans', name: 'New Orleans', pos: [-90.078, 29.976], source: 'wikipedia_nola', trust: 'approximate' },
  { id: 'lafayette', name: 'Lafayette', pos: [-92.028, 30.206], source: 'census_gazetteer', trust: 'reference' },
  { id: 'lake_charles', name: 'Lake Charles', pos: [-93.211, 30.199], source: 'census_gazetteer', trust: 'reference' },
  { id: 'houma', name: 'Houma', pos: [-90.708, 29.579], source: 'census_gazetteer', trust: 'reference' },
  { id: 'morgan_city', name: 'Morgan City', pos: [-91.192, 29.71], source: 'census_gazetteer', trust: 'reference' },
];
export const RIVER_META = {
  source: 'natural_earth_rivers',
  trust: 'reference',
  note: 'River lines are Natural Earth centerlines at 1:10,000,000. They show where the rivers run now, not how wide they are.',
};

export const CITIES_NOTE = 'A dot marks the internal point the Census Bureau gives for the place (New Orleans: the city center on Wikipedia). It does not show a city boundary.';

export const NAMES = {
  trust: 'schematic',
  source: 'placed_here',
  note: 'Water and land names are placed by hand in the general area. They are for reading the map. They are not measured.',
  water: [
    { id: 'gulf', text: 'Gulf of Mexico', pos: [-91.2, 28.9], size: 1.5 },
    { id: 'pontchartrain', text: 'Lake Pontchartrain', pos: [-90.1, 30.17], size: 1 },
    { id: 'borgne', text: 'Lake Borgne', pos: [-89.62, 30.05], size: 0.9 },
    { id: 'breton', text: 'Breton Sound', pos: [-89.38, 29.52], size: 0.9 },
    { id: 'barataria_bay', text: 'Barataria Bay', pos: [-89.93, 29.3], size: 0.9 },
    { id: 'terrebonne_bay', text: 'Terrebonne Bay', pos: [-90.55, 29.08], size: 0.9 },
    { id: 'atchafalaya_bay', text: 'Atchafalaya Bay', pos: [-91.45, 29.38], size: 0.9 },
    { id: 'vermilion_bay', text: 'Vermilion Bay', pos: [-92.0, 29.62], size: 0.9 },
    { id: 'calcasieu_lake', text: 'Calcasieu Lake', pos: [-93.3, 29.85], size: 0.8 },
    { id: 'sabine_lake', text: 'Sabine Lake', pos: [-93.88, 29.95], size: 0.8 },
  ],
  rivers: [
    { id: 'mississippi', text: 'Mississippi River', pos: [-91.05, 30.62], size: 1, line: 'Mississippi River' },
    { id: 'atchafalaya', text: 'Atchafalaya River', pos: [-91.85, 30.62], size: 0.9, line: 'Atchafalaya River' },
  ],
  land: [
    { id: 'louisiana', text: 'LOUISIANA', pos: [-92.2, 30.95], size: 1.6 },
    { id: 'texas', text: 'TEXAS', pos: [-93.95, 30.9], size: 1.2 },
    { id: 'mississippi_state', text: 'MISSISSIPPI', pos: [-89.1, 30.95], size: 1.2 },
  ],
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
  'Real shapes of the delta lobes at each age (the lobe shapes stay schematic).',
  'The land and water pattern on any single date before the Landsat years. The USGS persistent change layer shows only land that became water and stayed water, so it is not a map of one date.',
  'The exact date of each persistent loss. The data give the period between two image dates, so the fade inside a period is drawn here as an even spread.',
  'USGS basin land area after the 2016 composite, and a basin by basin CPRA projection (neither was found).',
  'Any elevation or depth value at a single place. The relief grid is averaged to cells of about 1.2 km, so it is not used for any local value.',
];
