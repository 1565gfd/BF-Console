// Add custom commands directly in the browser DevTools Console.
bf.add("hello", () => console.log("Hello from BitForge's Console!"), {
  description: "Print a friendly message",
  tags: ["example", "demo"],
  alias: "h"
});

// All three calls execute the same command:
bf.hello();
bf.h();
bf.command("h");

// Create an alias for a built-in command:
bf.alias("i", "inspect");
bf.i();
