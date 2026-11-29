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


test("inline image data is abbreviated in console results", () => {
  const { context } = boot();
  context.document.images = [{
    currentSrc: "data:image/jpeg;base64,VERY_LONG_IMAGE_PAYLOAD",
    src: "data:image/jpeg;base64,VERY_LONG_IMAGE_PAYLOAD",
    alt: "inline",
    naturalWidth: 20,
    naturalHeight: 20,
    complete: true
  }];
  const result = context.bf.images();
  assert.equal(result[0].src, "data:image/jpeg;base64,[omitted]");
  assert.doesNotMatch(JSON.stringify(result), /VERY_LONG_IMAGE_PAYLOAD/);
});

test("runtime source contains English-only text", () => {
  assert.doesNotMatch(source, /[\u0400-\u04FF]/u);
});


test("runtime exposes the expected version and public API", () => {
  const { context } = boot();
  assert.equal(context.bf.version, "1.0.6");
  for (const method of ["help", "search", "about", "run", "list"]) {
    assert.equal(typeof context.bf[method], "function");
  }
});

test("site detection does not accept lookalike domains", () => {
  const trusted = boot({ hostname: "docs.github.com" }).context;
  const lookalike = boot({ hostname: "github.com.example.org" }).context;
  assert.ok(trusted.bf.list().some(command => command.name === "github.repos"));
  assert.ok(!lookalike.bf.list().some(command => command.name === "github.repos"));
});

test("cookie results contain names but never cookie values", () => {
  const { context } = boot();
  context.document.cookie = "session_id=COOKIE_SECRET; theme=dark";
  const result = context.bf.cookies();
  assert.deepEqual(Array.from(result), ["session_id", "theme"]);
  assert.doesNotMatch(JSON.stringify(result), /COOKIE_SECRET|dark/);
});

test("network results are limited to the latest 60 resources", () => {
  const { context } = boot();
  context.performance.getEntriesByType = () => Array.from({ length: 75 }, (_, index) => ({
    name: `https://cdn.example/${index}.js`,
    initiatorType: "script",
    duration: index,
    transferSize: 10
  }));
  const result = context.bf.network();
  assert.equal(result.length, 60);
  assert.match(result[0].url, /15\.js$/);
  assert.match(result[59].url, /74\.js$/);
});

test("external links are unique and internal links are excluded", () => {
  const { context } = boot();
  context.document.links = [
    { href: "https://outside.example/a" },
    { href: "https://outside.example/a" },
    { href: "https://example.com/internal" }
  ];
  const result = context.bf.links();
  assert.deepEqual(Array.from(result), ["https://outside.example/a"]);
});

test("copyurl redacts credentials before writing to the clipboard", async () => {
  let copied = "";
  const { context } = boot({
    href: "https://example.com/callback?access_token=COPY_SECRET&view=1"
  });
  context.navigator.clipboard.writeText = async value => { copied = value; };
  assert.equal(await context.bf.copyurl(), true);
  assert.doesNotMatch(copied, /COPY_SECRET/);
  assert.match(copied, /access_token=%5BREDACTED%5D/);
});

test("SPA hash-route query credentials are redacted", () => {
  const { context } = boot({
    href: "https://example.com/#/callback?access_token=SPA_SECRET&state=STATE_SECRET"
  });
  const result = context.bf.url();
  assert.doesNotMatch(JSON.stringify(result), /SPA_SECRET|STATE_SECRET/);
  assert.match(JSON.stringify(result), /REDACTED/);
});

test("unrelated parameter names containing sensitive substrings are preserved", () => {
  const { context } = boot({
    href: "https://example.com/search?zipcode=12345&author=avi&accessToken=CAMEL_SECRET&view=map"
  });
  const result = context.bf.url();
  assert.match(result.search, /zipcode=12345/);
  assert.match(result.search, /author=avi/);
  assert.doesNotMatch(result.search, /CAMEL_SECRET/);
  assert.match(result.search, /accessToken=%5BREDACTED%5D/);
  assert.doesNotMatch(result.search, /REDACTED.*zipcode/);
});

test("GitHub repository command redacts credentials in repository links", () => {
  const { context } = boot({ hostname: "github.com" });
  context.document.querySelectorAll = selector => selector === 'a[href*="github.com/"]'
    ? [{ href: "https://github.com/acme/project?access_token=GITHUB_SECRET", innerText: "acme/project" }]
    : [];
  const result = context.bf.github.repos();
  assert.doesNotMatch(JSON.stringify(result), /GITHUB_SECRET/);
  assert.match(result[0].url, /access_token=%5BREDACTED%5D/);
});

test("YouTube videos without a rendered URL do not fall back to the current page", () => {
  const { context } = boot({ hostname: "youtube.com" });
  const card = {
    querySelector(selector) {
      if (selector === "#video-title") return { textContent: "Video without link", href: undefined };
      return null;
    }
  };
  context.document.querySelectorAll = () => [card];
  assert.deepEqual(Array.from(context.bf.youtube.videos()), []);
});

test("Reddit posts without a permalink keep an empty URL", () => {
  const { context } = boot({ hostname: "reddit.com" });
  const post = {
    getAttribute(name) {
      if (name === "post-title") return "Post without permalink";
      return null;
    },
    querySelector() { return null; }
  };
  context.document.querySelectorAll = () => [post];
  const result = context.bf.reddit.posts();
  assert.equal(result.length, 1);
  assert.equal(result[0].title, "Post without permalink");
  assert.equal(result[0].url, "");
});

test("Stack Overflow questions without a link are not assigned the current page URL", () => {
  const { context } = boot({ hostname: "stackoverflow.com" });
  const summary = {
    querySelector(selector) {
      if (selector === ".s-link") return { innerText: "Question without link", href: undefined };
      return null;
    }
  };
  context.document.querySelectorAll = () => [summary];
  assert.deepEqual(Array.from(context.bf.stackoverflow.questions()), []);
});

test("custom commands can be added and called by name", () => {
  const { context } = boot();
  context.bf.add("hello", value => "hello " + value, { description: "Greeting" });
  assert.equal(context.bf.hello("Avi"), "hello Avi");
  assert.ok(context.bf.list().some(command => command.name === "hello"));
});

test("aliases can invoke built-in commands and generic command dispatch", () => {
  const { context } = boot();
  context.bf.alias("i", "inspect");
  assert.deepEqual(context.bf.i(), context.bf.command("inspect"));
  assert.deepEqual(context.bf.command("i"), context.bf.inspect());
  assert.ok(context.bf.list().find(command => command.name === "inspect").aliases.includes("i"));
});

test("custom commands can define a short alias", () => {
  const { context } = boot();
  context.bf.add("greet", name => "Hi " + name, { alias: "g" });
  assert.equal(context.bf.g("Avi"), "Hi Avi");
  assert.equal(context.bf.command("g", "Avi"), "Hi Avi");
});

test("invalid aliases and duplicate names are rejected", () => {
  const { context } = boot();
  assert.throws(() => context.bf.alias("bad.name", "inspect"), /Alias must be/);
  assert.throws(() => context.bf.alias("help", "inspect"), /already in use/);
  assert.throws(() => context.bf.add("broken", "not a function"), /handler must be a function/);
});
test("command names cannot pollute or shadow Object.prototype", () => {
  const { context } = boot();
  const polluted = () => vm.runInContext("({}).pwn !== undefined", context);
  for (const name of ["constructor.prototype.pwn", "__proto__.pwn", "constructor.pwn", "prototype.pwn", "toString", "valueOf", "hasOwnProperty"]) {
    assert.throws(() => context.bf.add(name, () => 1), /reserved|plain identifier/, name);
  }
  assert.equal(polluted(), false);
  assert.equal(context.bf.list().some(command => /pwn|toString|valueOf/.test(command.name)), false);
});

test("alias names cannot shadow Object.prototype members", () => {
  const { context } = boot();
  for (const alias of ["toString", "constructor", "valueOf", "hasOwnProperty", "__proto__", "prototype"]) {
    assert.throws(() => context.bf.alias(alias, "inspect"), /reserved|plain identifier/, alias);
  }
  assert.equal(String(context.bf), "[object Object]");
});

test("malformed dotted command names are rejected", () => {
  const { context } = boot();
  for (const name of ["", " ", "a.", ".a", "a..b", "1abc", "a b", "a-b", "a.b-c"]) {
    assert.throws(() => context.bf.add(name, () => 1), /plain identifier/, JSON.stringify(name));
  }
  assert.equal(context.bf.list().some(command => command.name.includes("..") || command.name.endsWith(".")), false);
});

test("custom commands cannot attach to built-in commands, aliases, or values", () => {
  const { context } = boot();
  context.bf.alias("gh", "inspect");
  for (const name of ["help.sub", "inspect.sub", "gh.sub", "version.sub", "github.repos.sub"]) {
    assert.throws(() => context.bf.add(name, () => 1), /conflicts with existing|already in use/, name);
  }
  assert.equal(typeof context.bf.help.sub, "undefined");
  assert.equal(typeof context.bf.gh.sub, "undefined");
});

test("custom commands can extend namespaces and be called through them", () => {
  const { context } = boot();
  context.bf.add("tools.ping", () => "pong", { alias: "ping" });
  context.bf.add("tools.pong", () => "ping");
  assert.equal(context.bf.tools.ping(), "pong");
  assert.equal(context.bf.ping(), "pong");
  assert.equal(context.bf.command("tools.pong"), "ping");
  context.bf.add("github.extra", () => "extra");
  assert.equal(context.bf.github.extra(), "extra");
  assert.equal(typeof context.bf.github.repos, "function");
  assert.throws(() => context.bf.add("tools.ping", () => 1), /already in use/);
  assert.throws(() => context.bf.add("tools", () => 1), /already in use/);
});

test("a rejected add() leaves no half-registered command", () => {
  const { context } = boot();
  const before = context.bf.list().length;
  assert.throws(() => context.bf.add("mycmd", () => 1, { alias: "help" }), /already in use/);
  assert.throws(() => context.bf.add("mycmd", () => 1, { alias: "bad.alias" }), /Alias must be/);
  assert.throws(() => context.bf.add("grp.sub", () => 1, { alias: "grp" }), /already in use/);
  assert.throws(() => context.bf.add("same", () => 1, { alias: "same" }), /already in use/);
  assert.equal(context.bf.list().length, before);
  assert.equal(typeof context.bf.mycmd, "undefined");
  assert.equal(typeof context.bf.grp, "undefined");
  assert.equal(typeof context.bf.same, "undefined");
  // The names stay free after a rejected attempt.
  context.bf.add("mycmd", () => "ok", { alias: "mc" });
  assert.equal(context.bf.mc(), "ok");
});

test("aliases cannot collide with commands, namespaces, or other aliases", () => {
  const { context } = boot();
  context.bf.alias("i", "inspect");
  assert.throws(() => context.bf.alias("i", "site"), /already in use/);
  assert.throws(() => context.bf.alias("github", "inspect"), /already in use/);
  assert.throws(() => context.bf.alias("run", "inspect"), /already in use/);
  assert.throws(() => context.bf.alias("x", "missing"), /command not found/);
  assert.throws(() => context.bf.add("i", () => 1), /already in use/);
  assert.equal(context.bf.alias("i2", "i").command, "inspect");
});

test("commands and aliases cannot be overwritten or deleted from the page", () => {
  const { context } = boot();
  context.bf.add("keep", () => "original", { alias: "k" });
  assert.throws(() => { context.bf.keep = () => "hijacked"; }, TypeError);
  assert.throws(() => { context.bf.k = () => "hijacked"; }, TypeError);
  assert.throws(() => { delete context.bf.keep; }, TypeError);
  assert.equal(context.bf.keep(), "original");
});

test("add() tolerates missing or invalid options", () => {
  const { context } = boot();
  context.bf.add("a1", () => 1, null);
  context.bf.add("a2", () => 2, "text");
  context.bf.add("a3", () => 3, { tags: "nope", sites: [], description: "" });
  const commands = context.bf.list().filter(command => /^a[123]$/.test(command.name));
  assert.equal(commands.length, 3);
  assert.deepEqual(Array.from(commands, command => command.tags[0]), ["custom", "custom", "custom"]);
  assert.deepEqual(Array.from(commands, command => command.sites[0]), ["all", "all", "all"]);
});
