# Manual smoke tests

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
