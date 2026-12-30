# Agri Wisdom Agricultural Source Registry v1

**Status:** source catalogue foundation (not a live data integration)  
**Registry version:** 1.0.0  
**Reviewed:** 31 December 2026  
**Initial geography:** Kurigram and Rangpur, Bangladesh  
**Policy:** free-first; no paid APIs, paid datasets or paid asset workflows.

## Purpose

This registry gives Agri Wisdom a maintainable, source-attributed starting point for agricultural knowledge. It separates authoritative institutional evidence from global reference material and model-based weather services. It does not scrape or mirror source content, and it does not yet make field recommendations.

Implementation data lives in `src/agriculture/source-registry.ts`. The exported helpers filter sources by topic and geographic focus.

## Source groups

| Group | Preferred sources | Intended use |
|---|---|---|
| Local extension and advisories | DAE BAMIS | District advisories, crop-weather relationships, pests, diseases and crop calendars |
| Crop suitability and soil | BARC Agri-Advisory / Khamari-DAP; SRDI | Upazila suitability, land/soil context and nutrient guidance |
| Horticulture and non-rice crops | BARI | Official varieties, production packages and research |
| Rice | BRRI; Rice Knowledge Bank | Rice varieties, crop management and plant-health references |
| Weather and hydrology | BMD; BWDB/FFWC; BAMIS | Official forecasts, warnings, rainfall and river/flood situation |
| Research discovery | BARC ARMIS; Crossref; FAO | Research records, publication metadata and technical references |
| Global plant health | CABI Plantwise; FAO | Supporting diagnostic and extension knowledge |
| Model-based weather | Open-Meteo | Optional forecast/historical weather candidate, not official warnings |

## Registry fields

- `id`: stable machine identifier.
- `institution`, `name`, `nameBn`: source identity.
- `categories`: one or more content domains.
- `priority`: primary Bangladesh source or supporting global source.
- `geographicScope`, `regionFocus`: declared geographic applicability; not proof of local coverage for every record.
- `contentTypes`: expected content types, not a guarantee every page is currently available.
- `refreshHint`: suggested review cadence, not a claim about publisher update frequency.
- `integration`: `link-first`, `manual-curation` or `api-candidate`. An API candidate must be investigated; it does not imply an API exists or that scraping is permitted.
- `reliabilityNote`, `reuseNote`: source-specific cautions.

## Kurigram and Rangpur rollout

1. Begin with DAE/BAMIS district advisories for Kurigram and Rangpur. Capture publication date, valid period, district, crop, crop stage and source URL.
2. Link to BARC/Khamari-DAP for upazila crop suitability and soil context. Do not fabricate missing upazila values or infer a field result from a regional map.
3. Curate BARI horticulture and BRRI rice publications as separately versioned knowledge records. Store title, authors/institution, publication/release year and original URL.
4. Use BMD and BWDB/FFWC for official warnings and hydrological context. Keep issue time and valid period visible.
5. Consider Open-Meteo only as a clearly labelled model-based supporting feed after checking its current free-tier terms, attribution and rate limits. Official BMD warnings remain authoritative.
6. Add CABI/FAO and Crossref as supporting reference/discovery sources, not as replacements for Bangladesh recommendations.

## Evidence record required before advice

Every future imported or manually curated knowledge item should carry:

```ts
type AgriculturalEvidence = {
  sourceId: string;
  sourceUrl: string;
  title: string;
  publishedAt?: string;
  retrievedAt: string;
  validFrom?: string;
  validUntil?: string;
  geography?: { district?: string; upazila?: string; coordinates?: [number, number] };
  crop?: string;
  variety?: string;
  season?: string;
  cropStage?: string;
  language: 'bn' | 'en' | 'mixed';
  contentHash?: string;
  reviewStatus: 'unreviewed' | 'reviewed' | 'superseded';
  reviewedBy?: string;
  reuseTerms?: string;
};
```

Do not present an unreviewed record as a verified recommendation. Keep original source language and a link to the source. Translation must not change dosage, units, timing, crop stage or safety meaning.

## Freshness and safety rules

- Weather warnings and river/flood conditions: verify at display time; show issue timestamp and validity. Never cache a warning as if it were current.
- District agromet bulletins: check the issue date and forecast validity before display. BAMIS currently displays a notice that its AMISDP development project ended on 31 December 2024; this does not prove that every portal page is discontinued, so check each bulletin's actual timestamp.
- Crop packages, varieties and plant protection guidance: review at least quarterly and whenever the issuing institution publishes a replacement.
- Research: retain publication year, DOI/record link and evidence type; distinguish trial results from approved extension recommendations.
- Pesticide advice: this registry is not a pesticide approval database. Never infer registration, label dose, PHI, REI or legal use from a research paper or a global reference.
- Similar symptoms can have different causes. AI-generated summaries must show evidence sources, uncertainty and a route to local extension verification.

## Known limitations

- This is a source directory, not a crawler, ETL pipeline, database, weather integration or AI retrieval index.
- Some government portals are dynamic; an individual service URL may fail even when the portal advertises that service. Keep stable portal entry points and verify the target page manually.
- Availability, page structure, data freshness and reuse permissions can change. Re-check before production use.
- No source in this release is represented as providing a guaranteed public API unless explicitly documented by that provider.
- No external content is copied into the registry. All entries point to original publishers.

## Source entry points

- [BAMIS — DAE](https://www.bamis.gov.bd/en/)
- [BAMIS About](https://www.bamis.gov.bd/en/page/about-bamis-portal/)
- [BARC Agri-Advisory Portal](https://portal.cropzoning.gov.bd/)
- [BARC Crop Zoning](https://cropzoning.gov.bd/)
- [BARC applications directory](https://barcapps.gov.bd/)
- [BARI](https://bari.gov.bd/)
- [BRRI](https://brri.gov.bd/)
- [BRRI Rice Knowledge Bank](http://knowledgebank-brri.org/)
- [SRDI](https://srdi.gov.bd/)
- [BMD](https://www.bmd.gov.bd/)
- [BWDB Flood Forecasting and Warning Centre](https://ffwc.gov.bd/)
- [CABI Plantwise](https://www.cabi.org/what-we-do/cabi-centres/plantwise/)
- [FAO](https://www.fao.org/)
- [FAOSTAT](https://www.fao.org/faostat/)
- [Open-Meteo documentation](https://open-meteo.com/en/docs)
- [Crossref](https://www.crossref.org/)

## Official-source verification references

- BAMIS describes DAE's portal, district advisories, crop-weather information, pests/diseases and weather/hydrological data: [BAMIS About](https://www.bamis.gov.bd/en/page/about-bamis-portal/).
- BARC describes its bilingual, location-specific advisory portal and crop zoning services: [BARC Agri-Advisory](https://portal.cropzoning.gov.bd/).
- BARC describes crop suitability, soil fertility, fertilizer recommendations and the Khamari-DAP platform: [Crop Zoning](https://cropzoning.gov.bd/).
- BARC's directory lists ARMIS, crop calendars, maps, climate database, archive, LRI and drought-monitoring applications: [BARC Apps](https://barcapps.gov.bd/).

