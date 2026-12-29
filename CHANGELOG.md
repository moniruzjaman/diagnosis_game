# Changelog

All notable user-facing changes are recorded here.

## 1.0.0 — 2026-12-29

- Published the Agri Wisdom static PWA on GitHub Pages with automated build, validation and deployment from `main`.
- Documented installation, supported learning experiences, companion apps, privacy/data behaviour, licensing and educational safety limitations.
- Retained Vercel as the companion deployment for serverless/API capabilities.

## Unreleased

- Replaced the header navigation row with an accessible Home drawer containing every game route, companion app links, profile, sharing, language, sound, encyclopedia and PWA installation controls.
- Updated CABI and AgriChem cards to use their verified Vercel app domains and same-origin OG preview images.
- Made the header/footer chrome transparent and icon-led; added native install-prompt handling in the drawer.
- Updated the PWA manifest to launch directly at the Home hub, added three learning-stage shortcuts and rotated the service-worker cache to v5.

- Added a companion-app section with live links and app-specific OG preview images for the Diagnostic Field Guide, Plant Detective (CABI), PesticideNext (AgriChem) and author portfolio.
- Distinguished the game sound-effects control from the read-aloud TTS control with separate icons and accessible labels.
- Made the journey progress denominator derive from the actual four-stage configuration.

- Added unique direct routes and game-specific Open Graph/Twitter preview metadata for the 11 learning experiences.
- Added a guided learning path and restored Crop Doctor Wizard to the visible, completion-tracked mission list.
- Expanded the recommended core path to four stages: Field Scout, Crop Doctor Wizard, Rice Doctor Simulation and Smart Farmer.
- Improved Field Hunt touch and pointer drag selection.
- Improved Crop Doctor Wizard result sharing with score, maximum score, percentage and a direct game URL.
- Added regression checks for catalogue coverage, mission tracking, route metadata and Wizard result sharing.
