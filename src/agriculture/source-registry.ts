/**
 * Agri Wisdom — authoritative agricultural source registry (v1).
 *
 * Registry metadata only: this file does not scrape, mirror, or redistribute
 * source content. Re-check source availability, freshness and reuse terms
 * before using any source to generate field recommendations.
 */
export type AgricultureSourceCategory =
  | 'extension-advisory' | 'crop-production' | 'pest-disease'
  | 'soil-land' | 'weather-climate' | 'research' | 'global-reference';

export type AgricultureSourceAccess =
  | 'public-portal' | 'public-api' | 'searchable-index' | 'reference-site';

export interface AgricultureSource {
  id: string;
  name: string;
  nameBn: string;
  institution: string;
  categories: AgricultureSourceCategory[];
  access: AgricultureSourceAccess;
  url: string;
  geographicScope: 'Bangladesh' | 'Global';
  priority: 'primary' | 'supporting';
  languages: Array<'bn' | 'en'>;
  regionFocus: Array<'Kurigram' | 'Rangpur' | 'Bangladesh-wide' | 'Global'>;
  contentTypes: string[];
  refreshHint: 'weekly-check' | 'monthly-check' | 'quarterly-check' | 'on-demand';
  integration: 'link-first' | 'manual-curation' | 'api-candidate';
  reliabilityNote: string;
  reuseNote: string;
}

export const AGRICULTURE_SOURCE_REGISTRY_VERSION = '1.0.0';
export const AGRICULTURE_SOURCE_REGISTRY_UPDATED = '2026-12-31';

/**
 * Primary Bangladesh institutional sources are intentionally prioritised.
 * "api-candidate" means investigate a documented public interface first;
 * it does not assert that an API exists or that automated access is allowed.
 */
export const AGRICULTURE_SOURCES: AgricultureSource[] = [
  {
    id: 'dae-bamis', name: 'Bangladesh Agro-Meteorological Information Service (BAMIS)',
    nameBn: 'বাংলাদেশ কৃষি আবহাওয়া তথ্য সেবা (বামিস)', institution: 'Department of Agricultural Extension (DAE)',
    categories: ['extension-advisory', 'weather-climate', 'crop-production', 'pest-disease'],
    access: 'public-portal', url: 'https://www.bamis.gov.bd/en/',
    geographicScope: 'Bangladesh', priority: 'primary', languages: ['bn', 'en'],
    regionFocus: ['Kurigram', 'Rangpur', 'Bangladesh-wide'],
    contentTypes: ['district agromet bulletins', 'crop-weather information', 'crop packages', 'pest and disease notes', 'crop weather calendars', 'weather and river information'],
    refreshHint: 'weekly-check', integration: 'manual-curation',
    reliabilityNote: 'DAE portal; its own page states the AMISDP development project ended 31 Dec 2024. Verify each bulletin date and current operation before treating advice as current.',
    reuseNote: 'Link to the original bulletin. Confirm page-specific reuse terms before copying content.'
  },
  {
    id: 'barc-agri-advisory', name: 'BARC Agri-Advisory Portal', nameBn: 'বিএআরসি কৃষি পরামর্শ বাতায়ন',
    institution: 'Bangladesh Agricultural Research Council (BARC)',
    categories: ['extension-advisory', 'crop-production', 'soil-land', 'weather-climate'],
    access: 'public-portal', url: 'https://portal.cropzoning.gov.bd/',
    geographicScope: 'Bangladesh', priority: 'primary', languages: ['bn', 'en'],
    regionFocus: ['Kurigram', 'Rangpur', 'Bangladesh-wide'],
    contentTypes: ['upazila crop suitability', 'soil health maps', 'climate information', 'AEZ', 'crop economics', 'varieties and duration', 'cropping patterns', 'fertilizer recommendations'],
    refreshHint: 'quarterly-check', integration: 'link-first',
    reliabilityNote: 'Official BARC bilingual portal. Some service routes may be dynamic or unavailable to automated extraction; confirm the selected upazila and page manually.',
    reuseNote: 'Use as a source link; do not infer missing upazila values from neighbouring areas.'
  },
  {
    id: 'barc-khamari-dap', name: 'Khamari Digital Agriculture Platform', nameBn: 'খামারি ডিজিটাল কৃষি প্ল্যাটফর্ম',
    institution: 'BARC with SRDI and partner institutions',
    categories: ['extension-advisory', 'crop-production', 'soil-land'],
    access: 'public-portal', url: 'https://cropzoning.gov.bd/',
    geographicScope: 'Bangladesh', priority: 'primary', languages: ['bn', 'en'],
    regionFocus: ['Kurigram', 'Rangpur', 'Bangladesh-wide'],
    contentTypes: ['land-specific crop suitability', 'soil fertility', 'balanced fertilizer guidance', 'geospatial decision support'],
    refreshHint: 'quarterly-check', integration: 'link-first',
    reliabilityNote: 'National location-specific decision-support platform. Recommendations depend on correct land, soil and location inputs.',
    reuseNote: 'Keep recommendations attributed to the platform and retain location/context with any extracted result.'
  },
  {
    id: 'barc-apps', name: 'BARC Applications Directory', nameBn: 'বিএআরসি ওয়েব অ্যাপ্লিকেশনসমূহ',
    institution: 'Bangladesh Agricultural Research Council (BARC)',
    categories: ['research', 'soil-land', 'weather-climate', 'crop-production'],
    access: 'public-portal', url: 'https://barcapps.gov.bd/',
    geographicScope: 'Bangladesh', priority: 'primary', languages: ['en'],
    regionFocus: ['Bangladesh-wide'],
    contentTypes: ['ARMIS', 'crop calendars', 'maps', 'climate database', 'digital archive', 'land resource information', 'drought monitoring'],
    refreshHint: 'quarterly-check', integration: 'link-first',
    reliabilityNote: 'Directory of specialist BARC tools. Check each linked application independently for availability and data dates.',
    reuseNote: 'Directory listing does not imply all linked datasets share the same licence.'
  },
  {
    id: 'barc-armis', name: 'Agricultural Research Management Information System (ARMIS)', nameBn: 'কৃষি গবেষণা ব্যবস্থাপনা তথ্য পদ্ধতি',
    institution: 'Bangladesh Agricultural Research Council (BARC)',
    categories: ['research'], access: 'searchable-index',
    url: 'https://apps.barc.gov.bd/armis/', geographicScope: 'Bangladesh', priority: 'primary',
    languages: ['en'], regionFocus: ['Bangladesh-wide'],
    contentTypes: ['agricultural research records', 'institutional research metadata'],
    refreshHint: 'quarterly-check', integration: 'manual-curation',
    reliabilityNote: 'BARC research information index; record-level completeness and full-text availability vary.',
    reuseNote: 'Cite the individual record or publication, not only the index.'
  },
  {
    id: 'bari', name: 'Bangladesh Agricultural Research Institute (BARI)', nameBn: 'বাংলাদেশ কৃষি গবেষণা ইনস্টিটিউট',
    institution: 'BARI', categories: ['crop-production', 'pest-disease', 'research'],
    access: 'public-portal', url: 'https://bari.gov.bd/',
    geographicScope: 'Bangladesh', priority: 'primary', languages: ['bn', 'en'],
    regionFocus: ['Kurigram', 'Rangpur', 'Bangladesh-wide'],
    contentTypes: ['horticultural crop varieties', 'production technologies', 'research publications', 'crop protection information'],
    refreshHint: 'monthly-check', integration: 'manual-curation',
    reliabilityNote: 'Use institute publications and release notices as the evidence unit; distinguish released recommendations from experimental findings.',
    reuseNote: 'Preserve publication title, authors, year and original URL.'
  },
  {
    id: 'brri', name: 'Bangladesh Rice Research Institute (BRRI)', nameBn: 'বাংলাদেশ ধান গবেষণা ইনস্টিটিউট',
    institution: 'BRRI', categories: ['crop-production', 'pest-disease', 'research'],
    access: 'public-portal', url: 'https://brri.gov.bd/',
    geographicScope: 'Bangladesh', priority: 'primary', languages: ['bn', 'en'],
    regionFocus: ['Kurigram', 'Rangpur', 'Bangladesh-wide'],
    contentTypes: ['rice varieties', 'rice production technologies', 'rice pest and disease research', 'training and publications'],
    refreshHint: 'monthly-check', integration: 'manual-curation',
    reliabilityNote: 'Prefer official variety release and technical publications; match variety, season and agro-ecology.',
    reuseNote: 'Cite the exact BRRI publication or official variety description.'
  },
  {
    id: 'brri-rice-knowledge', name: 'Bangladesh Rice Knowledge Bank', nameBn: 'বাংলাদেশ রাইস নলেজ ব্যাংক',
    institution: 'BRRI', categories: ['crop-production', 'pest-disease'],
    access: 'reference-site', url: 'http://knowledgebank-brri.org/',
    geographicScope: 'Bangladesh', priority: 'supporting', languages: ['bn', 'en'],
    regionFocus: ['Bangladesh-wide'],
    contentTypes: ['rice production knowledge', 'variety and crop management references'],
    refreshHint: 'quarterly-check', integration: 'link-first',
    reliabilityNote: 'Check publication date and consistency with current BRRI recommendations.',
    reuseNote: 'Link to the original knowledge page and retain its attribution.'
  },
  {
    id: 'srdi', name: 'Soil Resource Development Institute (SRDI)', nameBn: 'মৃত্তিকা সম্পদ উন্নয়ন ইনস্টিটিউট',
    institution: 'SRDI', categories: ['soil-land'], access: 'public-portal',
    url: 'https://srdi.gov.bd/', geographicScope: 'Bangladesh', priority: 'primary',
    languages: ['bn', 'en'], regionFocus: ['Kurigram', 'Rangpur', 'Bangladesh-wide'],
    contentTypes: ['soil survey', 'soil classification', 'soil fertility information', 'land resource maps'],
    refreshHint: 'quarterly-check', integration: 'manual-curation',
    reliabilityNote: 'Soil recommendations must match the correct soil series, sampling depth, location and test date.',
    reuseNote: 'Do not convert map classes into field-specific lab results.'
  },
  {
    id: 'bmd', name: 'Bangladesh Meteorological Department (BMD)', nameBn: 'বাংলাদেশ আবহাওয়া অধিদপ্তর',
    institution: 'BMD', categories: ['weather-climate'], access: 'public-portal',
    url: 'https://www.bmd.gov.bd/', geographicScope: 'Bangladesh', priority: 'primary',
    languages: ['bn', 'en'], regionFocus: ['Kurigram', 'Rangpur', 'Bangladesh-wide'],
    contentTypes: ['weather forecasts', 'warnings', 'observations', 'climate information'],
    refreshHint: 'weekly-check', integration: 'link-first',
    reliabilityNote: 'Use official forecast issue time, valid period and station/location metadata.',
    reuseNote: 'Do not republish forecast data without checking BMD terms and attribution requirements.'
  },
  {
    id: 'bwdb-ffwc', name: 'Flood Forecasting and Warning Centre', nameBn: 'বন্যা পূর্বাভাস ও সতর্কীকরণ কেন্দ্র',
    institution: 'Bangladesh Water Development Board (BWDB)',
    categories: ['weather-climate'], access: 'public-portal',
    url: 'https://ffwc.gov.bd/', geographicScope: 'Bangladesh', priority: 'primary',
    languages: ['bn', 'en'], regionFocus: ['Kurigram', 'Rangpur', 'Bangladesh-wide'],
    contentTypes: ['river levels', 'flood forecasts', 'flood warnings', 'hydrological situation'],
    refreshHint: 'weekly-check', integration: 'link-first',
    reliabilityNote: 'Use the issue timestamp and river/station identifier. River conditions can change rapidly.',
    reuseNote: 'Show source and issue time; do not present old flood bulletins as live alerts.'
  },
  {
    id: 'cabi-plantwise', name: 'CABI Plantwise', nameBn: 'ক্যাবি প্ল্যান্টওয়াইজ',
    institution: 'CABI', categories: ['pest-disease', 'global-reference'],
    access: 'reference-site', url: 'https://www.cabi.org/what-we-do/cabi-centres/plantwise/',
    geographicScope: 'Global', priority: 'supporting', languages: ['en'],
    regionFocus: ['Global'],
    contentTypes: ['plant health diagnostic resources', 'crop protection knowledge', 'extension learning'],
    refreshHint: 'quarterly-check', integration: 'manual-curation',
    reliabilityNote: 'Global diagnostic references need local validation for Bangladesh crop, variety, climate and registered control options.',
    reuseNote: 'Respect publication and image licences; do not assume Plantwise material is open for unrestricted reuse.'
  },
  {
    id: 'fao', name: 'Food and Agriculture Organization of the United Nations', nameBn: 'জাতিসংঘের খাদ্য ও কৃষি সংস্থা',
    institution: 'FAO', categories: ['global-reference', 'crop-production', 'research'],
    access: 'reference-site', url: 'https://www.fao.org/',
    geographicScope: 'Global', priority: 'supporting', languages: ['en'],
    regionFocus: ['Global'],
    contentTypes: ['crop production guidance', 'plant health', 'climate and food security reports'],
    refreshHint: 'quarterly-check', integration: 'manual-curation',
    reliabilityNote: 'Use country-specific and publication-specific context; global guidance is not automatically a Bangladesh recommendation.',
    reuseNote: 'Follow FAO publication-specific copyright and reuse terms.'
  },
  {
    id: 'open-meteo', name: 'Open-Meteo Weather API', nameBn: 'ওপেন-মেটিও আবহাওয়া সেবা',
    institution: 'Open-Meteo', categories: ['weather-climate'],
    access: 'public-api', url: 'https://open-meteo.com/en/docs',
    geographicScope: 'Global', priority: 'supporting', languages: ['en'],
    regionFocus: ['Kurigram', 'Rangpur', 'Global'],
    contentTypes: ['forecast weather', 'historical weather', 'geocoding', 'weather model metadata'],
    refreshHint: 'weekly-check', integration: 'api-candidate',
    reliabilityNote: 'Model-based weather data; identify model, forecast issue time and grid/location. Not a substitute for official BMD warnings.',
    reuseNote: 'Check current API terms, attribution and free-tier limits before integration; no paid plan is assumed.'
  },
  {
    id: 'crossref', name: 'Crossref Metadata Search', nameBn: 'ক্রসরেফ গবেষণা মেটাডেটা',
    institution: 'Crossref', categories: ['research'],
    access: 'public-api', url: 'https://www.crossref.org/',
    geographicScope: 'Global', priority: 'supporting', languages: ['en'],
    regionFocus: ['Global'],
    contentTypes: ['DOI metadata', 'publication titles', 'authors', 'abstracts where deposited'],
    refreshHint: 'on-demand', integration: 'api-candidate',
    reliabilityNote: 'Metadata discovery only; Crossref registration is not proof that a paper is peer reviewed or its conclusions are correct.',
    reuseNote: 'Link to DOI landing pages and respect publisher full-text access terms.'
  },
  {
    id: 'faostat', name: 'FAOSTAT', nameBn: 'এফএও পরিসংখ্যান',
    institution: 'FAO', categories: ['research', 'global-reference'],
    access: 'public-portal', url: 'https://www.fao.org/faostat/',
    geographicScope: 'Global', priority: 'supporting', languages: ['en'],
    regionFocus: ['Bangladesh-wide', 'Global'],
    contentTypes: ['agricultural production statistics', 'area and yield series', 'food and input statistics'],
    refreshHint: 'quarterly-check', integration: 'api-candidate',
    reliabilityNote: 'Check country, item, element, unit, year and revision before comparing statistics.',
    reuseNote: 'Retain dataset citation and access date; avoid mixing national and modelled estimates without labelling.'
  },
];

export function getAgricultureSourcesByCategory(category: AgricultureSourceCategory): AgricultureSource[] {
  return AGRICULTURE_SOURCES.filter((source) => source.categories.includes(category));
}

export function getAgricultureSourcesForRegion(region: 'Kurigram' | 'Rangpur' | 'Bangladesh-wide' | 'Global'): AgricultureSource[] {
  return AGRICULTURE_SOURCES.filter((source) => source.regionFocus.includes(region));
}
