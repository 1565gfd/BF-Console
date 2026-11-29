/*!
 * BF Console — Universal Web Toolkit
 * Version: 1.0.0
 * License: MIT
 *
 * Load by pasting this file into the DevTools Console.
 * Read-only by default. No remote requests, telemetry, or credential extraction.
 */
(() => {
  "use strict";

  const VERSION = "1.0.0";
  const GLOBAL_KEY = "__BF_CONSOLE__";

  // Never overwrite globals that may belong to the website.
  if ("bf" in window || GLOBAL_KEY in window) {
    console.warn("[BF Console] Не удалось установить BF Console: window.bf или window.__BF_CONSOLE__ уже занято.");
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
    else console.info("[BF Console] Ничего не найдено.");
    return rows;
  }

  function safeText(value, max = 120) {
    return String(value || "").replace(/\s+/g, " ").trim().slice(0, max);
  }

  const SENSITIVE_PARAM = /(?:token|secret|password|passwd|auth|session|cookie|api[-_]?key|access[-_]?key|signature|sig|credential|code|jwt|assertion|client[-_]?secret|state|ticket)/i;

  // Redact likely credentials from query strings and URL fragments before display.
  function sanitizeUrl(rawUrl) {
    try {
      const url = new URL(String(rawUrl), location.href);
      if (url.username) url.username = "[REDACTED]";
      if (url.password) url.password = "[REDACTED]";
      for (const key of [...url.searchParams.keys()]) {
        if (SENSITIVE_PARAM.test(key)) url.searchParams.set(key, "[REDACTED]");
      }
      if (url.hash && url.hash.includes("=")) {
        const prefix = url.hash.startsWith("#/") ? "#/" : "#";
        const params = new URLSearchParams(url.hash.slice(prefix.length));
        let changed = false;
        for (const key of [...params.keys()]) {
          if (SENSITIVE_PARAM.test(key)) {
            params.set(key, "[REDACTED]");
            changed = true;
          }
        }
        if (changed) url.hash = prefix + params.toString();
      }
      return url.href;
    } catch {
      return "[INVALID URL]";
    }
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
      return { available: false, keys: [], error: "Недоступно браузеру" };
    }
  }

  register("help", "Показать команды, доступные на этом сайте", () => {
    const rows = [...registry.values()].filter(isAvailable).map(command => ({
      command: `bf.${command.name}()`,
      description: command.description,
      tags: command.tags.join(", ")
    }));
    console.info(`BF Console v${VERSION} · site: ${detectedSite}`);
    table(rows);
    console.info('Поиск: bf.search("слово") · Подробности: bf.about("command")');
    return rows;
  }, { tags: ["help", "справка"] });

  register("search", "Найти команды по имени, описанию, тегам или сайту", query => {
    const q = safeText(query, 100).toLowerCase();
    const rows = [...registry.values()].filter(isAvailable).filter(command =>
      !q || [command.name, command.description, ...command.tags, ...command.sites]
        .join(" ").toLowerCase().includes(q)
    ).map(command => ({
      command: `bf.${command.name}()`,
      description: command.description,
      tags: command.tags.join(", ")
    }));
    return table(rows);
  }, { tags: ["find", "search", "поиск"] });

  register("about", "Показать описание конкретной команды", name => {
    const command = registry.get(String(name || ""));
    if (!command || !isAvailable(command)) {
      console.warn("[BF Console] Команда не найдена или недоступна на этом сайте.");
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
  }, { tags: ["docs", "details", "описание"] });

  register("site", "Определить сайт и показать подходящие команды", () => {
    const result = {
      site: detectedSite,
      hostname,
      url: sanitizeUrl(location.href),
      title: document.title
    };
    console.info("[BF Console] Текущий сайт", result);
    return result;
  }, { tags: ["domain", "website", "сайт"] });

  register("inspect", "Краткая диагностика текущей страницы", () => {
    const result = {
      title: document.title,
      url: sanitizeUrl(location.href),
      readyState: document.readyState,
      language: document.documentElement.lang || "(не задан)",
      viewport: `${innerWidth} × ${innerHeight}`,
      documentSize: `${document.documentElement.scrollWidth} × ${document.documentElement.scrollHeight}`,
      scripts: document.scripts.length,
      stylesheets: document.styleSheets.length,
      images: document.images.length,
      links: document.links.length,
      forms: document.forms.length
    };
    console.info("[BF Console] Диагностика страницы", result);
    return result;
  }, { tags: ["diagnostics", "page", "анализ"] });

  register("url", "Показать компоненты URL текущей страницы", () => {
    const result = {
      href: sanitizeUrl(location.href),
      origin: location.origin,
      pathname: location.pathname,
      search: new URL(sanitizeUrl(location.href)).search,
      hash: new URL(sanitizeUrl(location.href)).hash
    };
    console.info(result);
    return result;
  }, { tags: ["url", "адрес"] });

  register("elements", "Посчитать основные HTML-элементы", () => {
    const selectors = ["header", "nav", "main", "footer", "button", "input", "a", "img", "form", "iframe"];
    const result = Object.fromEntries(selectors.map(selector =>
      [selector, document.querySelectorAll(selector).length]
    ));
    console.table(result);
    return result;
  }, { tags: ["dom", "html", "элементы"] });

  register("find", "Найти элементы по CSS-селектору", selector => {
    if (!selector) {
      console.info('Пример: bf.find("button.primary")');
      return [];
    }
    try {
      const nodes = [...document.querySelectorAll(String(selector))];
      console.info(`[BF Console] Найдено элементов: ${nodes.length}`);
      table(nodes.slice(0, 100).map((element, index) => ({
        number: index + 1,
        tag: element.tagName.toLowerCase(),
        id: element.id,
        className: typeof element.className === "string" ? safeText(element.className, 100) : "",
        text: safeText(element.innerText || element.getAttribute("aria-label"), 100)
      })));
      return nodes;
    } catch (error) {
      console.error("[BF Console] Некорректный CSS-селектор:", error.message);
      return [];
    }
  }, { tags: ["selector", "dom", "элементы"] });

  register("storage", "Показать имена ключей доступных хранилищ, не раскрывая значения", () => {
    const result = {
      localStorage: getStorageKeys("localStorage"),
      sessionStorage: getStorageKeys("sessionStorage")
    };
    console.info("[BF Console] Значения хранилищ намеренно скрыты.", result);
    return result;
  }, { tags: ["localstorage", "sessionstorage", "storage", "хранилище"] });

  register("cookies", "Показать имена доступных cookies без значений", () => {
    const names = document.cookie.split(";").map(item => item.trim().split("=")[0]).filter(Boolean);
    console.info("[BF Console] Значения cookies не отображаются.", names);
    return names;
  }, { tags: ["cookies", "privacy", "куки"] });

  register("network", "Показать последние ресурсы из Performance API", () => {
    const resources = performance.getEntriesByType("resource").slice(-60).map(entry => ({
      url: sanitizeUrl(entry.name),
      type: entry.initiatorType,
      durationMs: Math.round(entry.duration),
      transferSize: entry.transferSize || "недоступно"
    }));
    table(resources);
    return resources;
  }, { tags: ["network", "performance", "requests", "сеть"] });

  register("links", "Показать уникальные внешние ссылки", () => {
    const links = [...new Set([...document.links].map(link => link.href).filter(href => {
      try { return new URL(href).origin !== location.origin; }
      catch { return false; }
    }).map(sanitizeUrl))];
    table(links.slice(0, 150).map(url => ({ url })));
    return links;
  }, { tags: ["links", "ссылки"] });

  register("images", "Показать изображения и их размеры", () => {
    const images = [...document.images].map(image => ({
      src: sanitizeUrl(image.currentSrc || image.src),
      alt: safeText(image.alt, 100),
      width: image.naturalWidth,
      height: image.naturalHeight,
      loaded: image.complete && image.naturalWidth > 0
    }));
    table(images.slice(0, 150));
    return images;
  }, { tags: ["images", "media", "изображения"] });

  register("copyurl", "Скопировать URL текущей страницы", async () => {
    try {
      await navigator.clipboard.writeText(location.href);
      console.info("[BF Console] URL скопирован.");
      return true;
    } catch {
      console.warn("[BF Console] Браузер не разрешил доступ к буферу обмена.");
      return false;
    }
  }, { tags: ["clipboard", "copy", "копировать"] });

  // Site-specific commands. These inspect only information already rendered in the page.
  register("github.repos", "GitHub: найти ссылки на репозитории в текущем DOM", () => {
    const matches = [...document.querySelectorAll('a[href*="github.com/"]')]
      .map(anchor => {
        try {
          const url = new URL(anchor.href);
          const parts = url.pathname.split("/").filter(Boolean);
          if (url.hostname !== "github.com" || parts.length !== 2) return null;
          return { name: safeText(anchor.innerText || `${parts[0]}/${parts[1]}`), url: url.href };
        } catch { return null; }
      }).filter(Boolean);
    const unique = [...new Map(matches.map(item => [item.url, item])).values()];
    table(unique.slice(0, 100));
    return unique;
  }, { sites: ["github"], tags: ["github", "repositories", "репозитории"] });

  register("youtube.videos", "YouTube: показать видеокарточки, загруженные на странице", () => {
    const videos = [...document.querySelectorAll("ytd-video-renderer, ytd-rich-item-renderer, ytd-compact-video-renderer")]
      .map(element => ({
        title: safeText(element.querySelector("#video-title")?.textContent),
        url: element.querySelector("a#thumbnail")?.href || element.querySelector("#video-title")?.href
      })).filter(video => video.url);
    table(videos);
    return videos;
  }, { sites: ["youtube"], tags: ["youtube", "videos", "видео"] });

  register("google.results", "Google: показать ссылки из видимых результатов поиска", () => {
    const results = [...document.querySelectorAll("a")]
      .filter(anchor => anchor.querySelector("h3"))
      .map(anchor => ({ title: safeText(anchor.querySelector("h3").innerText), url: anchor.href }))
      .filter(result => result.title && result.url);
    table(results);
    return results;
  }, { sites: ["google"], tags: ["google", "search", "results", "результаты"] });

  register("discord.info", "Discord: определить загружен ли веб-интерфейс", () => {
    const result = {
      title: document.title,
      appDetected: Boolean(document.querySelector("#app-mount")),
      url: sanitizeUrl(location.href)
    };
    console.info("[BF Console] Discord page info", result);
    return result;
  }, { sites: ["discord"], tags: ["discord", "info"] });

  register("reddit.posts", "Reddit: показать заголовки видимых публикаций", () => {
    const posts = [...document.querySelectorAll("shreddit-post, article")]
      .map(element => ({
        title: safeText(element.getAttribute("post-title") || element.querySelector("h3")?.innerText),
        url: element.getAttribute("permalink") || element.querySelector('a[href*="/comments/"]')?.href
      })).filter(post => post.title || post.url);
    table(posts);
    return posts;
  }, { sites: ["reddit"], tags: ["reddit", "posts", "публикации"] });

  register("stackoverflow.questions", "Stack Overflow: показать заголовки видимых вопросов", () => {
    const questions = [...document.querySelectorAll(".s-post-summary")]
      .map(element => ({
        title: safeText(element.querySelector(".s-link")?.innerText),
        url: element.querySelector(".s-link")?.href
      })).filter(question => question.title && question.url);
    table(questions);
    return questions;
  }, { sites: ["stackoverflow"], tags: ["stackoverflow", "questions", "вопросы"] });

  const api = {
    version: VERSION,
    help: () => registry.get("help").handler(),
    search: query => registry.get("search").handler(query),
    about: name => registry.get("about").handler(name),
    run(name, ...args) {
      const command = registry.get(String(name));
      if (!command || !isAvailable(command)) {
        console.warn(`[BF Console] Команда "${name}" не найдена или недоступна на этом сайте. Используй bf.search("${name}").`);
        return undefined;
      }
      return command.handler(...args);
    },
    list() {
      return [...registry.values()].filter(isAvailable).map(({ name, description, sites, tags }) => ({
        name, description, sites, tags
      }));
    }
  };

  for (const command of registry.values()) {
    if (command.name.includes(".")) {
      const [group, action] = command.name.split(".");
      api[group] ||= {};
      api[group][action] = (...args) => api.run(command.name, ...args);
    } else if (!(command.name in api)) {
      api[command.name] = (...args) => api.run(command.name, ...args);
    }
  }

  Object.defineProperty(window, GLOBAL_KEY, {
    value: api, configurable: true, enumerable: false, writable: false
  });
  Object.defineProperty(window, "bf", {
    value: api, configurable: true, enumerable: true, writable: false
  });

  console.info(`%cBF Console v${VERSION} loaded`, "color:#7c9cff;font-weight:bold;font-size:14px");
  console.info(`Detected site: ${detectedSite} (${hostname})`);
  console.info('Введите bf.help() для списка команд или bf.search("слово") для поиска.');
})();
