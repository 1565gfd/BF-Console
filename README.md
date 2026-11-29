# BitForge's Console

**Universal Web Toolkit for DevTools** — a small JavaScript command library you can load manually in the browser's developer console.

**BF** is the short form of **BitForge's**; the browser API remains `bf.*`.

BitForge's Console provides:
- universal read-only page inspection commands;
- site-specific command packs for supported websites;
- searchable command discovery;
- a runtime command registry, custom commands, and short command aliases.

> BitForge's Console is a browser-page helper, not a browser extension. Paste the script again after a page reload or when you navigate to another site.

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

## Browser setup

These instructions appear on the repository front page so you can get started without opening a separate guide.

BitForge's Console works in desktop browsers that provide a JavaScript developer console. It is a manually loaded script, not an extension.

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

1. Open the website where you want to use BitForge's Console.
2. Open Developer Tools:
   - **Windows/Linux:** press `F12` or `Ctrl + Shift + J` to open the Console.
   - **macOS:** press `Option + Command + J`.
   - You can also open the browser menu and choose **More tools → Developer tools** (the menu wording may vary).
3. Select the **Console** tab if it is not already selected.
4. Open [`src/bf-console.js`](src/bf-console.js) in this repository.
5. Copy the entire file, paste it into the Console, and press **Enter**.
6. Check that BitForge's Console loaded by running `bf.help()`.

### Mozilla Firefox

1. Open the target website.
2. Press `Ctrl + Shift + K` on Windows/Linux or `Option + Command + K` on macOS.
3. Open [`src/bf-console.js`](src/bf-console.js), copy the full file, paste it into the Web Console, and press **Enter**.
4. Run `bf.help()` to verify that it loaded.

### Tor Browser

Tor Browser is based on Firefox.

1. Open the target website.
2. Open the Web Console with `Ctrl + Shift + K` (Windows/Linux) or `Option + Command + K` (macOS).
3. Paste the complete contents of [`src/bf-console.js`](src/bf-console.js) and press **Enter**.
4. Run `bf.help()`.

Tor Browser's privacy settings and site protections may limit some browser APIs or page information. BitForge's Console does not disable or bypass those protections.

### Firefox-based alternative browsers

The following browsers generally use Firefox-style developer tools:

- LibreWolf
- Waterfox
- Floorp
- Zen Browser

Open the browser's Web Console (usually `Ctrl + Shift + K` on Windows/Linux; macOS shortcuts may vary), paste the complete contents of [`src/bf-console.js`](src/bf-console.js), and press **Enter**. Then run `bf.help()`.

If the shortcut differs, open the browser menu and look for **Web Developer**, **Developer Tools**, or **Browser Tools**, then select **Web Console**.

### Safari (macOS)

1. Open Safari settings and enable the **Show features for web developers** / **Show Develop menu in menu bar** option. The wording depends on the Safari version.
2. Open the target website.
3. From the menu bar, choose **Develop → Show JavaScript Console**.
4. Paste the complete contents of [`src/bf-console.js`](src/bf-console.js) and press **Return**.
5. Run `bf.help()`.

### Mobile browsers

Most mobile browsers do not provide a normal, built-in developer console that supports this workflow. BitForge's Console is intended primarily for desktop browsers. Mobile remote-debugging workflows depend on the device, operating system, and browser and are not covered by this quick-start guide.

### Important notes

- Run BitForge's Console on the page where you want to inspect content.
- The script is not permanently installed. Run it again after reloading the page or navigating to another website.
- Browser versions, settings, extensions, and website policies can affect DevTools behavior.
- Some browser APIs or page data may be unavailable due to permissions, privacy protections, or cross-origin restrictions.
- Only paste code you have reviewed and trust.

For more detailed platform notes and troubleshooting, see the [Browser and Operating System Guide](docs/BROWSER-GUIDE.md).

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

## Add commands at runtime

You can add commands directly from DevTools without editing the source file:

```js
bf.add("hello", () => console.log("Hello from BitForge's Console!"), {
  description: "Print a friendly message",
  tags: ["example", "demo"],
  alias: "h"
});
```

Run the new command by its full name or short alias:

```js
bf.hello()
bf.h()
bf.command("h")
```

Create an alias for a built-in command:

```js
bf.alias("i", "inspect");
bf.i();
bf.command("i");
```

`bf.add(name, handler, options)` accepts optional `description`, `tags`, `sites`, and `alias` metadata.
`bf.alias(shortName, commandName)` creates an alias for an existing command. `bf.command(name, ...args)` runs a command by its full name or alias.

Custom commands and aliases exist only in the current page session and are cleared when the page reloads.

Naming rules: a command name uses letters, numbers, and underscores, optionally grouped with dots (`tools.ping`), and each part starts with a letter. An alias is a single such word. Names already used by a command, alias, namespace, or API method (`help`, `run`, `github`, ...) and names that match JavaScript object internals (`toString`, `constructor`, `__proto__`, ...) are rejected. A rejected `bf.add()` or `bf.alias()` call changes nothing. Commands and aliases that were added successfully are read-only for the rest of the session.

## Security model

- URL output redacts values for common sensitive query and fragment parameter names (for example, tokens, secrets, session IDs, API keys and authorization codes). This is best-effort protection, not a guarantee that every secret-bearing URL is detected.
- Storage inspection handles LocalStorage and SessionStorage access failures independently.
- BitForge's Console refuses to install if either `window.bf` or `window.__BF_CONSOLE__` is already present.
- Run automated tests with `npm test`; GitHub Actions runs them on pushes and pull requests.
- No remote script loading, telemetry, analytics, or network transmission is performed by BitForge's Console.
- The built-in commands are observational. They do not submit forms, change account settings, delete data, or bypass access controls.
- Storage and cookie commands show names only, never values.
- The library does not read passwords, authentication tokens, private messages, or server-side databases.
- `bf.find()` returns DOM element references to the local DevTools console because inspecting elements is its purpose. Do not share console output if the page contains private information.
- Browser APIs and site policies may restrict access to some information.
- Only run code you have reviewed. A page's own scripts and browser extensions remain outside BitForge's Console's security guarantees.

## Project structure

```text
BF-Console/
├── src/
│   └── bf-console.js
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
