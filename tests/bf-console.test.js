"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const source = fs.readFileSync(path.join(__dirname, "../src/bf-console.js"), "utf8");

function boot({ hostname = "example.com", href, localStorage, sessionStorage, preexisting } = {}) {
  const logs = [];
  const fakeConsole = {
    info: (...args) => logs.push(args),
    warn: (...args) => logs.push(args),
    error: (...args) => logs.push(args),
    table: (...args) => logs.push(args)
  };
  const pageUrl = href || `https://${hostname}/page?view=1`;
  const parsed = new URL(pageUrl);
  const context = {
    console: fakeConsole,
    URL,
    URLSearchParams,
    location: {
      href: parsed.href,
      hostname,
      origin: parsed.origin,
      pathname: parsed.pathname,
      search: parsed.search,
      hash: parsed.hash
    },
    document: {
      title: "Test page",
      readyState: "complete",
      documentElement: { lang: "en", scrollWidth: 1000, scrollHeight: 2000 },
      scripts: [],
      styleSheets: [],
      images: [],
      links: [],
      forms: [],
      querySelectorAll: () => []
    },
    performance: {
      getEntriesByType: () => [{
        name: "https://cdn.example/file?access_token=NETWORK_SECRET&v=1",
        initiatorType: "img",
        duration: 12,
        transferSize: 100
      }]
    },
    navigator: { clipboard: { writeText: async () => {} } },
    innerWidth: 1200,
    innerHeight: 800
  };
  context.window = context;
  if (localStorage !== undefined) Object.defineProperty(context, "localStorage", { configurable: true, get: () => localStorage });
  else context.localStorage = { length: 1, key: () => "local-key" };
  if (sessionStorage !== undefined) Object.defineProperty(context, "sessionStorage", { configurable: true, get: () => sessionStorage });
  else context.sessionStorage = { length: 1, key: () => "session-key" };
  if (preexisting) Object.assign(context, preexisting);
  vm.runInNewContext(source, context, { timeout: 1000 });
  return { context, logs };
}

test("sensitive query parameters are redacted in network results", () => {
  const { context } = boot();
  const rows = context.bf.network();
  assert.match(rows[0].url, /access_token=%5BREDACTED%5D/);
  assert.doesNotMatch(rows[0].url, /NETWORK_SECRET/);
});

test("sensitive parameters are redacted in link and image results", () => {
  const { context } = boot();
  context.document.links = [{ href: "https://outside.example/doc?id=42&session_id=LINK_SECRET" }];
  context.document.images = [{
    currentSrc: "https://img.example/a.png?api_key=IMAGE_SECRET",
    src: "https://img.example/a.png?api_key=IMAGE_SECRET",
    alt: "preview",
    naturalWidth: 10,
    naturalHeight: 20,
    complete: true
  }];
  const links = context.bf.links();
  const images = context.bf.images();
  assert.doesNotMatch(links.join(" "), /LINK_SECRET/);
  assert.doesNotMatch(JSON.stringify(images), /IMAGE_SECRET/);
  assert.match(links[0], /id=42/);
});

test("current page URL and hash credentials are redacted", () => {
  const { context } = boot({
    href: "https://example.com/callback?access_token=PAGE_SECRET#access_token=HASH_SECRET"
  });
  const result = context.bf.url();
  const serialized = JSON.stringify(result);
  assert.doesNotMatch(serialized, /PAGE_SECRET|HASH_SECRET/);
  assert.match(serialized, /REDACTED/);
});

test("storage getter failures are isolated per storage", () => {
  const { context } = boot({
    localStorage: undefined,
    sessionStorage: { length: 1, key: () => "available-key" }
  });
  Object.defineProperty(context, "localStorage", {
    configurable: true,
    get() { throw new Error("Access denied"); }
  });
  const result = context.bf.storage();
  assert.equal(result.localStorage.available, false);
  assert.equal(result.sessionStorage.available, true);
  assert.deepEqual(Array.from(result.sessionStorage.keys), ["available-key"]);
});

test("existing bf global is not overwritten", () => {
  const sentinel = { ownedByPage: true };
  const { context } = boot({ preexisting: { bf: sentinel } });
  assert.equal(context.bf, sentinel);
  assert.equal(context.__BF_CONSOLE__, undefined);
});

test("existing private global is not overwritten", () => {
  const sentinel = { ownedByPage: true };
  const { context } = boot({ preexisting: { __BF_CONSOLE__: sentinel } });
  assert.equal(context.__BF_CONSOLE__, sentinel);
  assert.equal(context.bf, undefined);
});

test("site-specific commands are listed only on their supported site", () => {
  const github = boot({ hostname: "github.com" }).context;
  const generic = boot({ hostname: "example.com" }).context;
  assert.ok(github.bf.list().some(command => command.name === "github.repos"));
  assert.ok(!generic.bf.list().some(command => command.name === "github.repos"));
});

test("invalid CSS selectors are handled without throwing", () => {
  const { context } = boot();
  assert.doesNotThrow(() => context.bf.find("["));
});

test("unknown commands are handled without throwing", () => {
  const { context } = boot();
  assert.doesNotThrow(() => context.bf.run("not.a.command"));
});


test("runtime source contains English-only text", () => {
  assert.doesNotMatch(source, /[\\u0400-\\u04FF]/u);
});
