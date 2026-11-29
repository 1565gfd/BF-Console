# BitForge's Console — Command reference

All commands run in the context of the currently open page.

## Discovery
- `bf.help()` — list commands available on this website.
- `bf.search("text")` — search by command name, description, tag, or supported site.
- `bf.about("command")` — show one command's description and availability.
- `bf.list()` — return metadata for available commands, including their aliases.
- `bf.run("name", ...args)` — run a command by its full name or alias (`bf.command()` does the same).
- `bf.version` — the installed version string.

## Universal
- `bf.site()`
- `bf.inspect()`
- `bf.url()`
- `bf.elements()`
- `bf.find("CSS selector")`
- `bf.storage()`
- `bf.cookies()`
- `bf.network()`
- `bf.links()`
- `bf.images()`
- `bf.copyurl()`

## Site-specific
- GitHub: `bf.github.repos()`
- YouTube: `bf.youtube.videos()`
- Google: `bf.google.results()`
- Discord: `bf.discord.info()`
- Reddit: `bf.reddit.posts()`
- Stack Overflow: `bf.stackoverflow.questions()`

The exact results depend on what the website has rendered in the current tab.

## Custom commands and aliases

- `bf.add("name", handler, options)` — register a custom command in the current page session.
- `bf.alias("x", "inspect")` — create a short alias for an existing command.
- `bf.command("x", ...args)` — execute a command by its full name or alias.

Naming rules: command names are letters, numbers, and underscores, optionally grouped with dots (`tools.ping`); each part must start with a letter. Names that are already used, belong to a built-in command or alias, or match JavaScript object internals (`toString`, `constructor`, `__proto__`, and similar) are rejected, and a rejected call changes nothing.

```js
bf.add("hello", () => "Hello!", { description: "Example command", alias: "h" });
bf.h();
bf.command("h");
bf.alias("i", "inspect");
bf.i();
```

Aliases and custom commands are temporary and are cleared on page reload. Alias names cannot replace existing API methods.