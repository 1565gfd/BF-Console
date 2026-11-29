# Changelog

All notable changes to WebForge Console are documented in this file.

## [1.0.3] - 2026-11-29

### Fixed
- Redacted credentials in SPA hash-route query strings.
- Prevented false-positive redaction of unrelated parameter names and added camelCase credential-key support.
- Sanitized URLs copied by `webforge.copyurl()` and returned by site-specific commands.
- Shortened inline Base64 image sources in `webforge.images()` output to avoid flooding the console.

### Changed
- Updated the source and package version to `1.0.3`.

This project follows [Semantic Versioning](https://semver.org/).

## [1.0.2] - 2026-11-29

### Changed
- Standardized built-in console messages, command descriptions, and command tags to English.
- Updated the source version constant and package metadata to `1.0.2`.
- Repaired the manual smoke-test checklist formatting.
- Added a regression test that prevents Cyrillic text from being introduced into the runtime source.

### Verified
- Preserved the existing read-only command behavior and best-effort URL redaction.
- Kept the existing Node.js test runner and GitHub Actions test workflow unchanged.

## [1.0.1]

- Added best-effort redaction for common sensitive URL parameters.
- Isolated LocalStorage and SessionStorage access failures.
- Prevented installation from overwriting existing global names.
- Added automated regression tests and GitHub Actions test execution.
