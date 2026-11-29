# Manual Smoke Tests

Automated regression tests are in `tests/webforge-console.test.js`. Run them with `npm test` using Node.js 20 or later. GitHub Actions runs the automated suite on pushes and pull requests.

Run WebForge Console on a generic website and on each supported website.

- [ ] The script loads without a syntax error.
- [ ] `bf.version` returns the expected version string.
- [ ] `bf.help()` lists universal commands.
- [ ] `bf.search("storage")` finds `bf.storage()`.
- [ ] `bf.about("inspect")` returns command metadata.
- [ ] `bf.site()` identifies the current hostname.
- [ ] `bf.inspect()` returns page metadata.
- [ ] `bf.find("a")` returns anchors without changing the page.
- [ ] `bf.storage()` lists key names only, not values.
- [ ] `bf.cookies()` lists cookie names only, not values.
- [ ] Site-specific commands are hidden on unrelated domains.
- [ ] Unsupported site-specific commands are rejected with a warning.
- [ ] Reloading the page requires loading the script again.
- [ ] URL outputs redact common sensitive query and fragment parameters.
- [ ] Storage access errors are isolated per storage object.
- [ ] Existing `window.bf` and `window.__BF_CONSOLE__` globals are not overwritten.
- [ ] Console messages and command descriptions are in English.
