# WebForge Console

**Universal Web Toolkit for DevTools** — a small JavaScript command library you can load manually in the browser's developer console.

WebForge Console provides:
- universal read-only page inspection commands;
- site-specific command packs for supported websites;
- searchable command discovery;
- a simple registry for adding your own commands.

> WebForge Console is a browser-page helper, not a browser extension. Paste the script again after a page reload or when you navigate to another site.

## Quick start

1. Open a website.
2. Open DevTools (`F12`) and select **Console**.
3. Open [`src/webforge-console.js`](src/webforge-console.js), copy its full contents, paste into the console, and press Enter.
4. Run:

```js
webforge.help()
```

Search commands:

```js
webforge.search("github")
webforge.search("storage")
webforge.search("images")
```

## Browser setup

These instructions appear on the repository front page so you can get started without opening a separate guide.

WebForge Console works in desktop browsers that provide a JavaScript developer console. It is a manually loaded script, not an extension.

### Chromium-based browsers

The following browsers use Chromium DevTools. The steps are almost identical:

- Google Chrome
- Microsoft Edge
- Brave
- Opera and Opera GX
- Vivaldi
- Yandex Browser
- Chromium
- Arc
- Other Chromium-based browsers

**Steps:**

1. Open the website where you want to use WebForge Console.
2. Open Developer Tools:
   - **Windows/Linux:** press `F12` or `Ctrl + Shift + J` to open the Console.
   - **macOS:** press `Option + Command + J`.
   - You can also open the browser menu and choose **More tools → Developer tools** (the menu wording may vary).
3. Select the **Console** tab if it is not already selected.
4. Open [`src/webforge-console.js`](src/webforge-console.js) in this repository.
5. Copy the entire file, paste it into the Console, and press **Enter**.
6. Check that WebForge Console loaded by running `webforge.help()`.

### Mozilla Firefox

1. Open the target website.
2. Press `Ctrl + Shift + K` on Windows/Linux or `Option + Command + K` on macOS.
3. Open [`src/webforge-console.js`](src/webforge-console.js), copy the full file, paste it into the Web Console, and press **Enter**.
4. Run `webforge.help()` to verify that it loaded.

### Tor Browser

Tor Browser is based on Firefox.

1. Open the target website.
2. Open the Web Console with `Ctrl + Shift + K` (Windows/Linux) or `Option + Command + K` (macOS).
3. Paste the complete contents of [`src/webforge-console.js`](src/webforge-console.js) and press **Enter**.
4. Run `webforge.help()`.

Tor Browser's privacy settings and site protections may limit some browser APIs or page information. WebForge Console does not disable or bypass those protections.

### Firefox-based alternative browsers

The following browsers generally use Firefox-style developer tools:

- LibreWolf
- Waterfox
- Floorp
- Zen Browser

Open the browser's Web Console (usually `Ctrl + Shift + K` on Windows/Linux; macOS shortcuts may vary), paste the complete contents of [`src/webforge-console.js`](src/webforge-console.js), and press **Enter**. Then run `webforge.help()`.

If the shortcut differs, open the browser menu and look for **Web Developer**, **Developer Tools**, or **Browser Tools**, then select **Web Console**.

### Safari (macOS)

1. Open Safari settings and enable the **Show features for web developers** / **Show Develop menu in menu bar** option. The wording depends on the Safari version.
2. Open the target website.
3. From the menu bar, choose **Develop → Show JavaScript Console**.
4. Paste the complete contents of [`src/webforge-console.js`](src/webforge-console.js) and press **Return**.
5. Run `webforge.help()`.

### Mobile browsers

Most mobile browsers do not provide a normal, built-in developer console that supports this workflow. WebForge Console is intended primarily for desktop browsers. Mobile remote-debugging workflows depend on the device, operating system, and browser and are not covered by this quick-start guide.

### Important notes

- Run WebForge Console on the page where you want to inspect content.
- The script is not permanently installed. Run it again after reloading the page or navigating to another website.
- Browser versions, settings, extensions, and website policies can affect DevTools behavior.
- Some browser APIs or page data may be unavailable due to permissions, privacy protections, or cross-origin restrictions.
- Only paste code you have reviewed and trust.

For more detailed platform notes and troubleshooting, see the [Browser and Operating System Guide](docs/BROWSER-GUIDE.md).

## Universal commands

| Command | Description |
|---|---|
| `webforge.help()` | List commands available on the current site |
| `webforge.search("term")` | Search command names, descriptions and tags |
| `webforge.about("inspect")` | Describe a command |
| `webforge.site()` | Detect the current website |
| `webforge.inspect()` | Summarize the current page |
| `webforge.url()` | Show URL components |
| `webforge.elements()` | Count common HTML elements |
| `webforge.find("button")` | Find DOM elements using a CSS selector |
| `webforge.storage()` | List LocalStorage/SessionStorage key names only |
| `webforge.cookies()` | List names of cookies visible to `document.cookie` only |
| `webforge.network()` | List recent Resource Timing entries |
| `webforge.links()` | List external links |
| `webforge.images()` | List images and dimensions |
| `webforge.copyurl()` | Copy the current page URL, if clipboard access is allowed |

## Site-specific commands

These commands are available only on matching hostnames:

| Website | Command |
|---|---|
| GitHub | `webforge.github.repos()` |
| YouTube | `webforge.youtube.videos()` |
| Google | `webforge.google.results()` |
| Discord | `webforge.discord.info()` |
| Reddit | `webforge.reddit.posts()` |
| Stack Overflow | `webforge.stackoverflow.questions()` |

Site commands inspect the DOM already rendered in the current tab. Website redesigns may require updating selectors.

## Add a command

In `src/webforge-console.js`, add a `register(...)` call before the `const api = { ... }` section:

```js
register(
  "hello",
  "Print a friendly message",
  () => console.log("Hello from WebForge Console!"),
  { tags: ["example", "demo"] }
);
```

It becomes available as:

```js
bf.hello()
webforge.search("demo")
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

Then call `webforge.github.mycheck()` on GitHub.

## Security model

- URL output redacts values for common sensitive query and fragment parameter names (for example, tokens, secrets, session IDs, API keys and authorization codes). This is best-effort protection, not a guarantee that every secret-bearing URL is detected.
- Storage inspection handles LocalStorage and SessionStorage access failures independently.
- WebForge Console refuses to install if either `window.bf` or `window.__BF_CONSOLE__` is already present.
- Run automated tests with `npm test`; GitHub Actions runs them on pushes and pull requests.
- No remote script loading, telemetry, analytics, or network transmission is performed by WebForge Console.
- The built-in commands are observational. They do not submit forms, change account settings, delete data, or bypass access controls.
- Storage and cookie commands show names only, never values.
- The library does not read passwords, authentication tokens, private messages, or server-side databases.
- `webforge.find()` returns DOM element references to the local DevTools console because inspecting elements is its purpose. Do not share console output if the page contains private information.
- Browser APIs and site policies may restrict access to some information.
- Only run code you have reviewed. A page's own scripts and browser extensions remain outside WebForge Console's security guarantees.

## Project structure

```text
WebForge-Console/
├── src/
│   └── webforge-console.js
├── docs/
│   ├── BROWSER-GUIDE.md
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
