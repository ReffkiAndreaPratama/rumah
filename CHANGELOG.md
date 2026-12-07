# Changelog

All notable changes to Rumah are documented here.
The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/)
and this project uses [Semantic Versioning](https://semver.org/).

## [1.1.2] - 2026-12-06

### Added

- Real screenshot of the page (`docs/screenshot.png`) shown in both READMEs.

## [1.1.1] - 2026-12-06

### Fixed

- Smoke test expects 10 service cards after the v2 services were added.

## [1.1.0] - 2026-12-06

### Added

- Suite control panel: start/stop all services from the Rumah page.
- PC to phone notifications (permission button + web notifications).

### Fixed

- HTML validation: explicit `type="button"` on the control buttons.

## [1.0.0] - 2026-12-06

### Added

- Launcher page with a card per service and live online/offline status.
- Configurable host address, saved on the device.
- PWA manifest so the page can be installed on a phone or TV.
- English and Indonesian README, MIT license, changelog, and CI.
- CI: HTML validation with html-validate, JavaScript syntax check, and a DOM smoke test.
