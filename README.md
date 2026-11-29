# BF Console

**Universal Web Toolkit for DevTools** — a small JavaScript command library you can load manually in the browser's developer console.

BF Console provides:
- universal read-only page inspection commands;
- site-specific command packs for supported websites;
- searchable command discovery;
- a simple registry for adding your own commands.

> BF Console is a browser-page helper, not a browser extension. Paste the script again after a page reload or when you navigate to another site.

## Quick start

1. Open a website.
2. Open DevTools (`F12`) and select **Console**.
3. Open [`src/bf-console.js`](src/bf-console.js), copy its full contents, paste into the console, and press Enter.
4. Run:

```js
bf.help()
```

Search commands:

```js
bf.search("github")
bf.search("storage")
bf.search("images")
```

## Browser and OS setup

See the [Browser and Operating System Guide](docs/BROWSER-GUIDE.md) for step-by-step instructions for Chrome, Firefox, Edge, Brave, Opera, Opera GX, Vivaldi, and Safari, plus Windows, macOS, Linux, ChromeOS, mobile limitations, and troubleshooting.

## Universal commands

| Command | Description |
|---|---|
| `bf.help()` | List commands available on the current site |
| `bf.search("term")` | Search command names, descriptions and tags |
| `bf.about("inspect")` | Describe a command |
| `bf.site()` | Detect the current website |
| `bf.inspect()` | Summarize the current page |
| `bf.url()` | Show URL components |
| `bf.elements()` | Count common HTML elements |
| `bf.find("button")` | Find DOM elements using a CSS selector |
| `bf.storage()` | List LocalStorage/SessionStorage key names only |
| `bf.cookies()` | List names of cookies visible to `document.cookie` only |
| `bf.network()` | List recent Resource Timing entries |
| `bf.links()` | List external links |
| `bf.images()` | List images and dimensions |
| `bf.copyurl()` | Copy the current page URL, if clipboard access is allowed |

## Site-specific commands

These commands are available only on matching hostnames:

| Website | Command |
|---|---|
| GitHub | `bf.github.repos()` |
| YouTube | `bf.youtube.videos()` |
| Google | `bf.google.results()` |
| Discord | `bf.discord.info()` |
| Reddit | `bf.reddit.posts()` |
| Stack Overflow | `bf.stackoverflow.questions()` |

Site commands inspect the DOM already rendered in the current tab. Website redesigns may require updating selectors.

## Add a command

In `src/bf-console.js`, add a `register(...)` call before the `const api = { ... }` section:

```js
register(
  "hello",
  "Print a friendly message",
  () => console.log("Hello from BF Console!"),
  { tags: ["example", "demo"] }
);
```

It becomes available as:

```js
bf.hello()
bf.search("demo")
```

For a site-specific command, pass a `sites` option:

```js
register(
  "github.mycheck",
  "A GitHub-only check",
  () => console.log(location.pathname),
  { sites: ["github"], tags: ["github", "example"] }
);
```

Then call `bf.github.mycheck()` on GitHub.

## Security model

- URL output redacts values for common sensitive query and fragment parameter names (for example, tokens, secrets, session IDs, API keys and authorization codes). This is best-effort protection, not a guarantee that every secret-bearing URL is detected.
- Storage inspection handles LocalStorage and SessionStorage access failures independently.
- BF Console refuses to install if either `window.bf` or `window.__BF_CONSOLE__` is already present.
- Run automated tests with `npm test`; GitHub Actions runs them on pushes and pull requests.

- No remote script loading, telemetry, analytics, or network transmission is performed by BF Console.
- The built-in commands are observational. They do not submit forms, change account settings, delete data, or bypass access controls.
- Storage and cookie commands show names only, never values.
- The library does not read passwords, authentication tokens, private messages, or server-side databases.
- `bf.find()` returns DOM element references to the local DevTools console because inspecting elements is its purpose. Do not share console output if the page contains private information.
- Browser APIs and site policies may restrict access to some information.
- Only run code you have reviewed. A page's own scripts and browser extensions remain outside BF Console's security guarantees.

## Project structure

```text
BF-Console/
├── src/
│   └── bf-console.js
├── docs/
│   ├── COMMANDS.md
│   └── SECURITY.md
├── examples/
│   └── custom-command.js
├── tests/
│   └── smoke-test.md
├── .gitignore
├── CHANGELOG.md
├── CONTRIBUTING.md
├── LICENSE
├── README.md
└── SECURITY.md
```

## License

MIT. See [LICENSE](LICENSE).
