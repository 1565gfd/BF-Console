# Manual smoke tests\n\nAutomated regression tests are in `tests/bf-console.test.js`. Run them with `npm test` (Node.js 20+). GitHub Actions runs the suite on pushes and pull requests.

Run the library on a generic website and each supported website.

- [ ] Script loads without a syntax error.
- [ ] `bf.version` returns the version string.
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
\n- [ ] URL outputs redact common sensitive query parameters.\n- [ ] Storage access errors are isolated per storage object.\n- [ ] Existing `window.bf` and `window.__BF_CONSOLE__` globals are not overwritten.\n