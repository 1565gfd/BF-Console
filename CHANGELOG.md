# Changelog

All notable changes to BitForge's Console are documented in this file.

## [1.0.6] - 2026-11-29

### Fixed
- Prevented prototype pollution through custom command names such as `constructor.prototype.x`.
- Rejected malformed command names (`a.`, `a..b`, `.a`) and names that shadow `Object.prototype` members (`toString`, `valueOf`, `constructor`, and similar) for both commands and aliases.
- Made `bf.add()` atomic: a rejected call (for example, an alias that is already in use) no longer leaves a half-registered command.
- Prevented custom commands from attaching to built-in commands, aliases, or non-namespace values (for example `help.sub` or `version.sub`).
- Showed clear error messages instead of a raw `TypeError` when a command name conflicts with an existing value.
- Made `bf.add()` tolerate `null` or non-object options and non-string `tags`/`sites` entries.

### Changed
- Commands, namespaces, and aliases exposed on `bf` are now read-only and non-deletable, so the page cannot desynchronize them from the command registry.
- Namespace objects such as `bf.github` no longer have a prototype.
- Added regression tests for all of the above. Updated the runtime and package version to `1.0.6`.

## [1.0.5] - 2026-11-29

### Added
- Added `bf.add()` to register custom commands at runtime.
- Added `bf.alias()` to create short aliases for built-in and custom commands.
- Added `bf.command()` to execute commands by name or alias.
- Included aliases in `bf.list()` metadata.

### Changed
- Updated the runtime and package version to `1.0.5`.
- Custom commands and aliases are session-only and cleared after a page reload.

## [1.0.3] - 2026-11-29

### Fixed
- Redacted credentials in SPA hash-route query strings.
- Prevented false-positive redaction of unrelated parameter names and added camelCase credential-key support.
- Sanitized URLs copied by `bf.copyurl()` and returned by site-specific commands.
- Shortened inline Base64 image sources in `bf.images()` output to avoid flooding the console.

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
