# Command reference

All commands run in the context of the currently open page.

## Discovery
- `webforge.help()` — list commands available on this website.
- `webforge.search("text")` — search by command name, description, tag, or supported site.
- `webforge.about("command")` — show one command's description and availability.
- `webforge.list()` — return metadata for available commands.

## Universal
- `webforge.site()`
- `webforge.inspect()`
- `webforge.url()`
- `webforge.elements()`
- `webforge.find("CSS selector")`
- `webforge.storage()`
- `webforge.cookies()`
- `webforge.network()`
- `webforge.links()`
- `webforge.images()`
- `webforge.copyurl()`

## Site-specific
- GitHub: `webforge.github.repos()`
- YouTube: `webforge.youtube.videos()`
- Google: `webforge.google.results()`
- Discord: `webforge.discord.info()`
- Reddit: `webforge.reddit.posts()`
- Stack Overflow: `webforge.stackoverflow.questions()`

The exact results depend on what the website has rendered in the current tab.
