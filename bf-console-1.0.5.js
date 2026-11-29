/*!
 * BitForge's Console — Universal Web Toolkit
 * Version: 1.0.5
 * License: MIT
 *
 * Load by pasting this file into the DevTools Console.
 * Read-only by default. No remote requests, telemetry, or credential extraction.
 */
(() => {
  "use strict";

  const VERSION = "1.0.5";
  const GLOBAL_KEY = "__BF_CONSOLE__";

  // Never overwrite globals that may belong to the website.
  if ("bf" in window || GLOBAL_KEY in window) {
    console.warn("[BitForge's Console] Installation aborted: window.bf or window.__BF_CONSOLE__ is already in use.");
    return;
  }

  const hostname = location.hostname.toLowerCase();
  const SITE_DOMAINS = Object.freeze({
    github: ["github.com"],
    youtube: ["youtube.com", "youtu.be"],
    google: ["google.com"],
    discord: ["discord.com", "discordapp.com"],
    reddit: ["reddit.com"],
    stackoverflow: ["stackoverflow.com"]
  });

  const detectedSite = Object.entries(SITE_DOMAINS).find(([, domains]) =>
    domains.some(domain => hostname === domain || hostname.endsWith(`.${domain}`))
  )?.[0] || "generic";

  const registry = new Map();
  const aliases = new Map();

  function resolveCommandName(name) {
    const key = String(name || "");
    return aliases.get(key) || key;
  }

  function exposeCommand(name) {
    const parts = name.split(".");
    let target = api;
    for (const part of parts.slice(0, -1)) {
      if (!(part in target)) target[part] = {};
      target = target[part];
    }
    const action = parts[parts.length - 1];
    if (action in target) return;
    target[action] = (...args) => api.run(name, ...args);
  }

  function register(name, description, handler, options = {}) {
    if (registry.has(name)) throw new Error(`Duplicate BF command: ${name}`);
    registry.set(name, {
      name,
      description,
      handler,
      sites: options.sites || ["all"],
      tags: options.tags || []
    });
  }

  function isAvailable(command) {
    return command.sites.includes("all") || command.sites.includes(detectedSite);
  }

  function table(rows) {
    if (rows.length) console.table(rows);
    else console.info("[BitForge's Console] No results found.");
    return rows;
  }

  function safeText(value, max = 120) {
    return String(value || "").replace(/\s+/g, " ").trim().slice(0, max);
  }

  // Match sensitive parameter names as complete hyphen/underscore-delimited tokens.
  // This avoids false positives such as "author" or "zipcode".
  const SENSITIVE_PARAM = /(?:^|[-_])(?:token|secret|password|passwd|auth|session|cookie|api[-_]?key|access[-_]?key|signature|sig|credential|code|jwt|assertion|state|ticket)(?=$|[-_])/i;

  function redactParams(params) {
    let changed = false;
    for (const key of [...params.keys()]) {
      const normalizedKey = key.replace(/([a-z0-9])([A-Z])/g, "$1-$2");
      if (SENSITIVE_PARAM.test(normalizedKey)) {
        params.set(key, "[REDACTED]");
        changed = true;
      }
    }
    return changed;
  }

  // Redact likely credentials from URL query strings and both ordinary and SPA hash queries.
  function sanitizeUrl(rawUrl) {
    try {
      const url = new URL(String(rawUrl), location.href);
      if (url.username) url.username = "[REDACTED]";
      if (url.password) url.password = "[REDACTED]";

      redactParams(url.searchParams);

      if (url.hash) {
        const routeQueryIndex = url.hash.indexOf("?");
        if (url.hash.startsWith("#/") && routeQueryIndex !== -1) {
          const route = url.hash.slice(0, routeQueryIndex);
          const params = new URLSearchParams(url.hash.slice(routeQueryIndex + 1));
          if (redactParams(params)) url.hash = route + "?" + params.toString();
        } else if (url.hash.includes("=")) {
          const params = new URLSearchParams(url.hash.slice(1));
          if (redactParams(params)) url.hash = "#" + params.toString();
        }
      }

      return url.href;
    } catch {
      return "[INVALID URL]";
    }
  }

  function displayImageSource(rawSource) {
    const source = String(rawSource || "");
    if (/^data:/i.test(source)) {
      const commaIndex = source.indexOf(",");
      return commaIndex === -1 ? "[INLINE DATA IMAGE]" : source.slice(0, commaIndex) + ",[omitted]";
    }
    return sanitizeUrl(source);
  }

  function sanitizeOptionalUrl(rawUrl) {
    return typeof rawUrl === "string" && rawUrl.trim() ? sanitizeUrl(rawUrl.trim()) : "";
  }

  // Read the literal href attribute. The .href property of an empty anchor resolves
  // to the current page URL, which must never be mistaken for a real item permalink.
  function optionalAnchorUrl(anchor) {
    return anchor && typeof anchor.getAttribute === "function"
      ? sanitizeOptionalUrl(anchor.getAttribute("href"))
      : "";
  }

  function getStorageKeys(storageName) {
    try {
      const storage = window[storageName];
      const keys = [];
      for (let index = 0; index < storage.length; index += 1) {
        keys.push(storage.key(index));
      }
      return { available: true, keys };
    } catch {
      return { available: false, keys: [], error: "Blocked by the browser" };
    }
  }

  register("help", "List commands available on this website", () => {
    const rows = [...registry.values()].filter(isAvailable).map(command => ({
      command: `bf.${command.name}()`,
      aliases: [...aliases].filter(([, target]) => target === command.name).map(([alias]) => `bf.${alias}()`).join(", "),
      description: command.description,
      tags: command.tags.join(", ")
    }));
    console.info(`BitForge's Console v${VERSION} · site: ${detectedSite}`);
    table(rows);
    console.info('Search: bf.search("term") · Details: bf.about("command")');
    return rows;
  }, { tags: ["help", "documentation"] });

  register("search", "Search commands by name, description, tags, or website", query => {
    const q = safeText(query, 100).toLowerCase();
    const rows = [...registry.values()].filter(isAvailable).filter(command =>
      !q || [command.name, command.description, ...command.tags, ...command.sites,
        ...[...aliases].filter(([, target]) => target === command.name).map(([alias]) => alias)]
        .join(" ").toLowerCase().includes(q)
    ).map(command => ({
      command: `bf.${command.name}()`,
      description: command.description,
      tags: command.tags.join(", ")
    }));
    return table(rows);
  }, { tags: ["find", "search"] });

  register("about", "Show details for a command", name => {
    const command = registry.get(resolveCommandName(name));
    if (!command || !isAvailable(command)) {
      console.warn("[BitForge's Console] Command not found or unavailable on this website.");
      return null;
    }
    const result = {
      command: `bf.${command.name}()`,
      description: command.description,
      sites: command.sites.join(", "),
      tags: command.tags.join(", ")
    };
    console.info(result);
    return result;
  }, { tags: ["docs", "details", "description"] });

  register("site", "Detect the current website and show matching commands", () => {
    const result = {
      site: detectedSite,
      hostname,
      url: sanitizeUrl(location.href),
      title: document.title
    };
    console.info("[BitForge's Console] Current website", result);
    return result;
  }, { tags: ["domain", "website"] });

  register("inspect", "Summarize the current page", () => {
    const result = {
      title: document.title,
      url: sanitizeUrl(location.href),
      readyState: document.readyState,
      language: document.documentElement.lang || "(not set)",
      viewport: `${innerWidth} × ${innerHeight}`,
      documentSize: `${document.documentElement.scrollWidth} × ${document.documentElement.scrollHeight}`,
      scripts: document.scripts.length,
      stylesheets: document.styleSheets.length,
      images: document.images.length,
      links: document.links.length,
      forms: document.forms.length
    };
    console.info("[BitForge's Console] Page diagnostics", result);
    return result;
  }, { tags: ["diagnostics", "page", "inspection"] });

  register("url", "Show the components of the current page URL", () => {
    const result = {
      href: sanitizeUrl(location.href),
      origin: location.origin,
      pathname: location.pathname,
      search: new URL(sanitizeUrl(location.href)).search,
      hash: new URL(sanitizeUrl(location.href)).hash
    };
    console.info(result);
    return result;
  }, { tags: ["url", "address"] });

  register("elements", "Count common HTML elements", () => {
    const selectors = ["header", "nav", "main", "footer", "button", "input", "a", "img", "form", "iframe"];
    const result = Object.fromEntries(selectors.map(selector =>
      [selector, document.querySelectorAll(selector).length]
    ));
    console.table(result);
    return result;
  }, { tags: ["dom", "html", "elements"] });

  register("find", "Find elements using a CSS selector", selector => {
    if (!selector) {
      console.info('Example: bf.find("button.primary")');
      return [];
    }
    try {
      const nodes = [...document.querySelectorAll(String(selector))];
      console.info(`[BitForge's Console] Elements found: ${nodes.length}`);
      table(nodes.slice(0, 100).map((element, index) => ({
        number: index + 1,
        tag: element.tagName.toLowerCase(),
        id: element.id,
        className: typeof element.className === "string" ? safeText(element.className, 100) : "",
        text: safeText(element.innerText || element.getAttribute("aria-label"), 100)
      })));
      return nodes;
    } catch (error) {
      console.error("[BitForge's Console] Invalid CSS selector:", error.message);
      return [];
    }
  }, { tags: ["selector", "dom", "elements"] });

  register("storage", "List available storage keys without revealing values", () => {
    const result = {
      localStorage: getStorageKeys("localStorage"),
      sessionStorage: getStorageKeys("sessionStorage")
    };
    console.info("[BitForge's Console] Storage values are intentionally hidden.", result);
    return result;
  }, { tags: ["localstorage", "sessionstorage", "storage"] });

  register("cookies", "List available cookie names without their values", () => {
    const names = document.cookie.split(";").map(item => item.trim().split("=")[0]).filter(Boolean);
    console.info("[BitForge's Console] Cookie values are not displayed.", names);
    return names;
  }, { tags: ["cookies", "privacy"] });

  register("network", "List recent resources from the Performance API", () => {
    const resources = performance.getEntriesByType("resource").slice(-60).map(entry => ({
      url: sanitizeUrl(entry.name),
      type: entry.initiatorType,
      durationMs: Math.round(entry.duration),
      transferSize: entry.transferSize || "unavailable"
    }));
    table(resources);
    return resources;
  }, { tags: ["network", "performance", "requests"] });

  register("links", "List unique external links", () => {
    const links = [...new Set([...document.links].map(link => link.href).filter(href => {
      try { return new URL(href).origin !== location.origin; }
      catch { return false; }
    }).map(sanitizeUrl))];
    table(links.slice(0, 150).map(url => ({ url })));
    return links;
  }, { tags: ["links"] });

  register("images", "List images and their dimensions", () => {
    const images = [...document.images].map(image => ({
      src: displayImageSource(image.currentSrc || image.src),
      alt: safeText(image.alt, 100),
      width: image.naturalWidth,
      height: image.naturalHeight,
      loaded: image.complete && image.naturalWidth > 0
    }));
    table(images.slice(0, 150));
    return images;
  }, { tags: ["images", "media"] });

  register("copyurl", "Copy the current page URL", async () => {
    try {
      await navigator.clipboard.writeText(sanitizeUrl(location.href));
      console.info("[BitForge's Console] URL copied.");
      return true;
    } catch {
      console.warn("[BitForge's Console] The browser denied clipboard access.");
      return false;
    }
  }, { tags: ["clipboard", "copy"] });

  // Site-specific commands. These inspect only information already rendered in the page.
  register("github.repos", "GitHub: find repository links in the current DOM", () => {
    const matches = [...document.querySelectorAll('a[href*="github.com/"]')]
      .map(anchor => {
        try {
          const url = new URL(anchor.href);
          const parts = url.pathname.split("/").filter(Boolean);
          if (url.hostname !== "github.com" || parts.length !== 2) return null;
          const safeUrl = sanitizeUrl(url.href);
          return { name: safeText(anchor.innerText || `${parts[0]}/${parts[1]}`), url: safeUrl };
        } catch { return null; }
      }).filter(Boolean);
    const unique = [...new Map(matches.map(item => [item.url, item])).values()];
    table(unique.slice(0, 100));
    return unique;
  }, { sites: ["github"], tags: ["github", "repositories"] });

  register("youtube.videos", "YouTube: list video cards rendered on the page", () => {
    const videos = [...document.querySelectorAll("ytd-video-renderer, ytd-rich-item-renderer, ytd-compact-video-renderer")]
      .map(element => {
        const thumbnail = element.querySelector("a#thumbnail");
        const titleLink = element.querySelector("#video-title");
        return {
          title: safeText(titleLink?.textContent),
          url: optionalAnchorUrl(thumbnail) || optionalAnchorUrl(titleLink)
        };
      }).filter(video => video.url);
    table(videos);
    return videos;
  }, { sites: ["youtube"], tags: ["youtube", "videos"] });

  register("google.results", "Google: list links from visible search results", () => {
    const results = [...document.querySelectorAll("a")]
      .filter(anchor => anchor.querySelector("h3"))
      .map(anchor => ({ title: safeText(anchor.querySelector("h3").innerText), url: sanitizeUrl(anchor.href) }))
      .filter(result => result.title && result.url);
    table(results);
    return results;
  }, { sites: ["google"], tags: ["google", "search", "results"] });

  register("discord.info", "Discord: detect whether the web interface is loaded", () => {
    const result = {
      title: document.title,
      appDetected: Boolean(document.querySelector("#app-mount")),
      url: sanitizeUrl(location.href)
    };
    console.info("[BitForge's Console] Discord page info", result);
    return result;
  }, { sites: ["discord"], tags: ["discord", "info"] });

  register("reddit.posts", "Reddit: list titles of visible posts", () => {
    const posts = [...document.querySelectorAll("shreddit-post, article")]
      .map(element => {
        const permalink = element.getAttribute("permalink");
        const postLink = element.querySelector('a[href*="/comments/"]');
        return {
          title: safeText(element.getAttribute("post-title") || element.querySelector("h3")?.innerText),
          url: sanitizeOptionalUrl(permalink) || optionalAnchorUrl(postLink)
        };
      }).filter(post => post.title || post.url);
    table(posts);
    return posts;
  }, { sites: ["reddit"], tags: ["reddit", "posts"] });

  register("stackoverflow.questions", "Stack Overflow: list titles of visible questions", () => {
    const questions = [...document.querySelectorAll(".s-post-summary")]
      .map(element => {
        const link = element.querySelector(".s-link");
        return {
          title: safeText(link?.innerText),
          url: optionalAnchorUrl(link)
        };
      }).filter(question => question.title && question.url);
    table(questions);
    return questions;
  }, { sites: ["stackoverflow"], tags: ["stackoverflow", "questions"] });

  const api = {
    version: VERSION,
    help: () => registry.get("help").handler(),
    search: query => registry.get("search").handler(query),
    about: name => registry.get("about").handler(name),
    run(name, ...args) {
      const command = registry.get(resolveCommandName(name));
      if (!command || !isAvailable(command)) {
        console.warn(`[BitForge's Console] Command "${name}" not found or unavailable on this website. Try bf.search("${name}").`);
        return undefined;
      }
      return command.handler(...args);
    },
    list() {
      return [...registry.values()].filter(isAvailable).map(({ name, description, sites, tags }) => ({
        name, description, sites, tags,
        aliases: [...aliases].filter(([, target]) => target === name).map(([alias]) => alias)
      }));
    },
    command(name, ...args) {
      return api.run(name, ...args);
    },
    alias(shortName, targetName) {
      const alias = String(shortName || "").trim();
      const target = resolveCommandName(targetName);
      if (!/^[a-z][a-z0-9_]*$/i.test(alias)) throw new TypeError("Alias must be a short identifier using letters, numbers, or underscores.");
      if (alias in api || registry.has(alias) || aliases.has(alias)) throw new Error("BF alias is already in use: " + alias);
      if (!registry.has(target)) throw new Error("BF command not found: " + targetName);
      aliases.set(alias, target);
      Object.defineProperty(api, alias, { configurable: true, enumerable: true, writable: false, value: (...args) => api.run(alias, ...args) });
      return { alias, command: target };
    },
    add(name, handler, options = {}) {
      const commandName = String(name || "").trim();
      if (!/^[a-z][a-z0-9_.]*$/i.test(commandName)) throw new TypeError("Command name must use letters, numbers, underscores, and optional dot groups.");
      if (typeof handler !== "function") throw new TypeError("Command handler must be a function.");
      const parts = commandName.split("."); let target = api;
      for (const part of parts.slice(0, -1)) { if (!(part in target)) target = {}; else target = target[part]; }
      if (parts[parts.length - 1] in target || registry.has(commandName)) throw new Error("BF command name is already in use: " + commandName);
      const description = safeText(options.description || ("Custom command: " + commandName), 160);
      register(commandName, description, handler, { sites: Array.isArray(options.sites) && options.sites.length ? options.sites : ["all"], tags: Array.isArray(options.tags) ? options.tags : ["custom"] });
      exposeCommand(commandName);
      if (options.alias) api.alias(options.alias, commandName);
      console.info("[BitForge's Console] Custom command added: bf." + commandName + "()");
      return { name: commandName, description, alias: options.alias || null };
    }
  };

  for (const command of registry.values()) exposeCommand(command.name);

  Object.defineProperty(window, GLOBAL_KEY, {
    value: api, configurable: true, enumerable: false, writable: false
  });
  Object.defineProperty(window, "bf", {
    value: api, configurable: true, enumerable: true, writable: false
  });

  console.info(`%cBitForge's Console v${VERSION} loaded`, "color:#7c9cff;font-weight:bold;font-size:14px");
  console.info(`Detected site: ${detectedSite} (${hostname})`);
  console.info('Run bf.help() to list commands or bf.search("term") to search.');
})();

