// Example: add this inside src/bf-console.js before `const api = { ... }`.
register(
  "hello",
  "Print a friendly message",
  () => console.log("Hello from BitForge's Console!"),
  { tags: ["example", "demo"] }
);

// Example site-specific command:
register(
  "github.mycheck",
  "Show the current GitHub path",
  () => console.log(location.pathname),
  { sites: ["github"], tags: ["github", "example"] }
);
