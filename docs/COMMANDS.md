# BitForge's Console — Command reference

All commands run in the context of the currently open page.

## Discovery
- `bf.help()` — list commands available on this website.
- `bf.search("text")` — search by command name, description, tag, or supported site.
- `bf.about("command")` — show one command's description and availability.
- `bf.list()` — return metadata for available commands.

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
