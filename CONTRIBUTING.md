# Contributing

Thanks for helping improve BitForge's Console!

1. Keep universal commands site-independent.
2. Put site-specific commands behind an explicit `sites` allow-list.
3. Prefer read-only inspection. Any future write/action command must be clearly named and require deliberate user confirmation.
4. Never add credential extraction, authentication bypasses, hidden telemetry, or remote code loading.
5. Do not commit `.env` files, tokens, passwords, cookies, browser profiles, or personal data.
6. Keep documentation and command descriptions updated.
7. Test commands on the target site and on a generic page where possible.
8. Run `npm test` (Node.js 20 or later) before opening a pull request, and add a regression test for every bug you fix.
9. Update `CHANGELOG.md` and keep the version identical in `src/bf-console.js` and `package.json`.

Use descriptive commit messages and include reproduction steps for bug reports.
