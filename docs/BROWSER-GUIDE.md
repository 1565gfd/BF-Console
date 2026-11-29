# Browser and Operating System Guide

WebForge Console is a JavaScript file that you manually run in a desktop browser's Developer Tools console. It is not a browser extension and does not install permanently. You may need to load it again after a page reload or when you navigate to another website.

> **Safety first:** JavaScript entered in DevTools runs with the privileges of the current page. Only run the official WebForge Console source after reviewing it. Never paste code you do not understand, and never share console output that may contain private page data.

## 1. Prepare WebForge Console

1. Open the official [WebForge Console repository](https://github.com/1565gfd/BF-Console).
2. Open [src/webforge-console.js](../src/webforge-console.js).
3. Select and copy the complete file contents.
4. Open the website where you want to use WebForge Console.
5. Open that browser's Developer Tools and select its **Console** panel.
6. Paste the script into the console and press **Enter**.
7. Wait for the `WebForge Console v...` loaded message.
8. Run:

```js
webforge.help()
```

To search for a command:

```js
webforge.search("storage")
```

If the console reports that `window.bf` or `window.__BF_CONSOLE__` is already occupied, WebForge Console will not overwrite it. Reload the page and try again before loading other scripts.

## 2. Browser instructions

### Google Chrome

1. Open the target website.
2. Open DevTools with **F12** or **Ctrl + Shift + J** (Windows/Linux).
3. On macOS, use **Option + Command + J**.
4. Select **Console** if it is not already selected.
5. Paste the reviewed source code, press **Enter**, and run `webforge.help()`.

Chrome may block pasting into DevTools as a self-XSS safety measure. Follow the warning shown by Chrome's console; do not bypass it for code from an untrusted source.

Official help: [Chrome DevTools](https://developer.chrome.com/docs/devtools/).

### Mozilla Firefox

1. Open the target website.
2. Open the Web Console with **Ctrl + Shift + K** (Windows/Linux).
3. On macOS, use **Option + Command + K**.
4. Paste the reviewed source into the console and press **Enter**.
5. Run `webforge.help()`.

Firefox may display a warning about pasting code. Read the warning and follow the browser's on-screen instructions only after verifying the source.

Official help: [Firefox Developer Tools](https://firefox-source-docs.mozilla.org/devtools-user/).

### Microsoft Edge

1. Open the target website.
2. Open DevTools with **F12** or **Ctrl + Shift + J** (Windows/Linux).
3. On macOS, use **Option + Command + J**.
4. Select **Console**.
5. Paste the reviewed source, press **Enter**, and run `webforge.help()`.

If Edge displays a warning that pasting is disabled, follow its on-screen guidance only after checking the source.

Official help: [Microsoft Edge DevTools](https://learn.microsoft.com/microsoft-edge/devtools/).

### Brave

1. Open the target website in Brave.
2. Open DevTools with **F12** or **Ctrl + Shift + J** (Windows/Linux).
3. On macOS, use **Option + Command + J**.
4. Select **Console**.
5. Paste the reviewed source, press **Enter**, and run `webforge.help()`.

Brave is Chromium-based, so its DevTools workflow and paste-protection prompts are similar to Chrome's.

Official help: [Brave Help Center](https://support.brave.com/).

### Opera and Opera GX

1. Open the target website.
2. Open Developer Tools with **Ctrl + Shift + I** (Windows/Linux) or **Option + Command + I** (macOS). You can also use the browser menu to open Developer Tools.
3. Select **Console**.
4. Paste the reviewed source, press **Enter**, and run `webforge.help()`.

If Developer Tools are not available from the menu, check Opera's settings and keyboard-shortcut help for your version.

Official help: [Opera Help](https://help.opera.com/).

### Vivaldi

1. Open the target website.
2. Open Developer Tools with **F12** or **Ctrl + Shift + I** (Windows/Linux). On macOS, use **Option + Command + I**.
3. Select **Console**.
4. Paste the reviewed source, press **Enter**, and run `webforge.help()`.

Vivaldi is Chromium-based; console behavior and paste-protection prompts may resemble Chrome's.

Official help: [Vivaldi Help](https://help.vivaldi.com/).

### Yandex Browser

1. Open the target website in Yandex Browser.
2. Open Developer Tools with **Ctrl + Shift + J** or **Ctrl + Shift + I** (Windows/Linux), if supported by your version.
3. You can also open Developer Tools from the browser menu.
4. Select **Console**.
5. Paste the reviewed source, press **Enter**, and run `webforge.help()`.

Yandex Browser is Chromium-based. Exact menu names and shortcuts may vary by version and operating system.

Official help: [Yandex Browser Help](https://yandex.com/support/browser/).

### Chromium and other Chromium-based browsers

This procedure also applies to desktop browsers based on Chromium, including Chromium itself and many regional or privacy-focused Chromium browsers.

1. Open the target website.
2. Open Developer Tools with **F12** or **Ctrl + Shift + J** (Windows/Linux). On macOS, try **Option + Command + J**.
3. Select **Console**.
4. Paste the reviewed source, press **Enter**, and run `webforge.help()`.

Browsers such as Arc and other Chromium derivatives may use different menus or shortcuts. If the shortcut does not work, open Developer Tools from the browser menu and select **Console**.

### Firefox-based browsers

Firefox derivatives such as Tor Browser, LibreWolf, Waterfox, Floorp, and Zen Browser generally use Firefox Developer Tools.

1. Open the target website.
2. Try **Ctrl + Shift + K** (Windows/Linux) or **Option + Command + K** (macOS).
3. If the shortcut differs, open **Web Developer Tools** from the browser menu.
4. Select **Console** or **Web Console**.
5. Paste the reviewed source, press **Enter**, and run `webforge.help()`.

Some hardened configurations may disable Developer Tools or restrict page scripting. Do not bypass policies or security settings managed by an organization.

### Safari (macOS)

Safari's Web Inspector must be enabled before it can be used.

1. Open Safari.
2. Open **Safari → Settings → Advanced**.
3. Enable **Show features for web developers** (on older Safari versions, the option may be named **Show Develop menu in menu bar**).
4. Open the target website.
5. Choose **Develop → Show Web Inspector**, or use **Option + Command + I**.
6. Select **Console**.
7. Paste the reviewed source, press **Enter**, and run `webforge.help()`.

Safari is supported only where its Web Inspector provides a JavaScript console. Menu labels can differ between macOS and Safari versions.

Official help: [Safari Web Inspector](https://webkit.org/web-inspector/).

## 3. Operating system notes

The browser steps above are the same regardless of operating system; the main differences are keyboard shortcuts and how DevTools is opened.

### Windows 10 and Windows 11

- Common shortcut: **F12** to open DevTools.
- Chrome/Edge/Brave and many Chromium browsers: **Ctrl + Shift + J** opens the Console directly.
- Firefox and many Firefox-based browsers: **Ctrl + Shift + K** opens the Web Console.
- On some laptops, you may need **Fn + F12** because the function keys control hardware features.
- If DevTools are disabled by an organization or administrator, do not attempt to bypass that policy.

### macOS

- Chrome/Edge/Brave and many Chromium browsers: **Option + Command + J** opens the Console.
- Firefox and many Firefox-based browsers: **Option + Command + K** opens the Web Console.
- Safari: enable the Develop features first; then use **Option + Command + I** for Web Inspector.
- On some keyboards, the Option key may be labeled **Alt**.

### Linux

- Chrome/Chromium/Brave/Edge and many Chromium browsers: **F12** or **Ctrl + Shift + J**.
- Firefox and many Firefox-based browsers: **Ctrl + Shift + K**.
- Opera/Vivaldi: **F12** or **Ctrl + Shift + I**.
- Desktop environments or window managers may intercept function keys. If a shortcut does not work, open Developer Tools from the browser menu.

### ChromeOS

- Open Chrome on the target page.
- Use **Ctrl + Shift + J** to open the Console, or open Developer Tools from Chrome's menu.
- Paste the reviewed source, press **Enter**, and run `webforge.help()`.

## 4. Mobile devices and other platforms

WebForge Console is designed for a desktop-class browser with a full Developer Tools JavaScript console.

- **Android and iOS browsers:** ordinary mobile browser apps generally do not provide the same full DevTools console. WebForge Console is not officially supported in their standard browsing interface.
- **iPadOS:** desktop-class browsing features vary by browser and system version; a full JavaScript console may not be available.
- **Embedded browsers and in-app web views:** support depends on whether the host application exposes Developer Tools.
- **Other operating systems:** if your browser provides a JavaScript DevTools console that can execute pasted source in the current page context, the same Quick Start procedure may work. This is not a guarantee of compatibility.

Do not install unofficial extensions or remote scripts as a workaround.

## 5. Troubleshooting

| Problem | What to try |
|---|---|
| DevTools does not open | Open Developer Tools from the browser menu. Check whether your keyboard requires **Fn** with function keys. |
| No Console panel is visible | Select the **Console** tab in DevTools. |
| The browser blocks pasting | Read the browser's self-XSS warning and follow its instructions only after reviewing the official source. |
| `bf is not defined` | Check that the full script was pasted and executed without syntax errors. |
| WebForge Console says a global is already occupied | Reload the page, then load WebForge Console before other scripts that might define the same global. |
| Commands are missing | Run `webforge.help()`; site-specific commands appear only on their supported websites. |
| A command returns no results | The website may not have rendered matching content, or its page structure may have changed. |
| Clipboard command fails | Browser clipboard permissions and secure-context restrictions may prevent `webforge.copyurl()` from working. |
| WebForge Console disappears after navigation | This is expected. Reload the source on the new page. |

## 6. Compatibility and limitations

- Use a current desktop version of Chrome, Firefox, Edge, Brave, Opera, Opera GX, Vivaldi, Yandex Browser, or Safari. Other Chromium- and Firefox-based desktop browsers may also work if they provide a compatible DevTools console.
- Browser menus, shortcuts, and paste-protection behavior can change between versions.
- WebForge Console inspects the current page's rendered DOM and browser APIs; it does not bypass browser security boundaries.
- Cross-origin frames, browser-internal pages, extension pages, and restricted pages may not be accessible.
- Site-specific commands depend on the website's current DOM and may stop working after redesigns.
- WebForge Console is not a browser extension and does not automatically run on every page.
