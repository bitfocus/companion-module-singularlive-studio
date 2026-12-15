# Changelog

All notable changes to this module are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [3.0.1] - 2026-12-15

### Changed

- The connection setting is now labeled "App URL, API URL or API Token", matching the Manage Access window, and the help shows an example of each.

### Fixed

- The API URL from the Manage Access window (`.../controlapps/<token>/control`) now works. Previously the module read `control` as the token.

## [3.0.0] - 2026-12-02

### Added

- Any action option can be set with an expression.
- Composition and control node dropdowns have a Learn button that switches a button made with an earlier version from the composition's name to its id.
- Animate Toggle action, which toggles a composition between its In and Out states.
- Increase Number Field action, which increases a number control node by a given amount.
- Start command for the Update Time Control Field action.

### Changed

- **Breaking:** requires Companion 4.3 or later, as the module now uses Companion module API 2.0.
- Composition and control node dropdowns now store the composition's id rather than its name, so buttons keep working when a composition is renamed. The Update Selection Field action still stores the name.
- Buttons made with an earlier version keep working: the composition name they hold becomes an expression giving that name. Pick the composition again, or use Learn, to make them use the id.
- Requests always target compositions by subcomposition id, so compositions sharing a name and the root composition are targeted reliably.
- Color fields are sent as an `rgba(...)` string, a format documented by the Singular API.
- Failed requests are now reported: rate limiting (HTTP 429) shows a warning with the time until the limit resets, other API errors show an error, and network failures show a connection failure.
- An invalid or missing token is now reported in the connection status.
- Requests use Node's built-in `fetch`.

### Fixed

- API URLs with a trailing slash, a query string or surrounding spaces are now read correctly.
- The Update Color Field action no longer throws on a value it cannot parse.
- Gradient fields are no longer listed in the Update Control Node action, which sent them text they cannot use.
- The example API URL in the help text now uses the correct `/apiv2/controlapps/` path.

### Removed

- The `node-fetch` dependency.
- Unused legacy action handling code.

## [2.1.2] - 2025-01-19

### Changed

- Updated to Node 22.

### Fixed

- Control nodes are collected by id instead of title, so nodes with duplicate titles are all available.

## [2.1.1] - 2024-09-01

### Changed

- Updated dependencies.

## [2.1.0] - 2024-02-21

### Added

- Update Color Field action.

## [2.0.1] - 2023-12-30

### Changed

- Updated dependencies.

## [2.0.0] - 2023-03-19

### Added

- Update Selection Field action.
- Control nodes on the root composition can be updated.

### Changed

- Rewritten for Companion 3.
- Updated to the Singular API v2.

## [1.0.11] - 2022-02-02

### Changed

- Tidied package metadata.

## [1.0.10] - 2022-02-02

### Changed

- Updated for changes to the Companion module API.

## [1.0.9] - 2021-10-15

### Added

- Variables are parsed in control node values.

## [1.0.8] - 2021-08-30

### Fixed

- Missing compositions.

## [1.0.7] - 2021-08-25

### Fixed

- Error handling message.

## [1.0.6] - 2021-08-19

### Fixed

- "fields of undefined" error.

## [1.0.5] - 2021-05-28

### Fixed

- Update actions.

## [1.0.4] - 2020-11-10

### Added

- Animate In and Animate Out actions.
- Update Control Node action.
- Checkbox and button control node support.
- Connection by API URL or token, replacing email and password.

[Unreleased]: https://github.com/bitfocus/companion-module-singularlive-studio/compare/v3.0.1...HEAD
[3.0.1]: https://github.com/bitfocus/companion-module-singularlive-studio/compare/v3.0.0...v3.0.1
[3.0.0]: https://github.com/bitfocus/companion-module-singularlive-studio/compare/v2.1.2...v3.0.0
[2.1.2]: https://github.com/bitfocus/companion-module-singularlive-studio/compare/v2.1.1...v2.1.2
[2.1.1]: https://github.com/bitfocus/companion-module-singularlive-studio/compare/v2.1.0...v2.1.1
[2.1.0]: https://github.com/bitfocus/companion-module-singularlive-studio/compare/v2.0.1...v2.1.0
[2.0.1]: https://github.com/bitfocus/companion-module-singularlive-studio/compare/v2.0.0...v2.0.1
[2.0.0]: https://github.com/bitfocus/companion-module-singularlive-studio/compare/v1.0.11...v2.0.0
[1.0.11]: https://github.com/bitfocus/companion-module-singularlive-studio/compare/v1.0.10...v1.0.11
[1.0.10]: https://github.com/bitfocus/companion-module-singularlive-studio/compare/v1.0.9...v1.0.10
[1.0.9]: https://github.com/bitfocus/companion-module-singularlive-studio/compare/v1.0.8...v1.0.9
[1.0.8]: https://github.com/bitfocus/companion-module-singularlive-studio/compare/v1.0.7...v1.0.8
[1.0.7]: https://github.com/bitfocus/companion-module-singularlive-studio/compare/v1.0.6...v1.0.7
[1.0.6]: https://github.com/bitfocus/companion-module-singularlive-studio/compare/v1.0.5...v1.0.6
[1.0.5]: https://github.com/bitfocus/companion-module-singularlive-studio/compare/v1.0.4...v1.0.5
[1.0.4]: https://github.com/bitfocus/companion-module-singularlive-studio/releases/tag/v1.0.4
