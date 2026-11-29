# Security notes

BitForge's Console is designed as a local, manually loaded DevTools helper.

## Data handling
- The project contains no API keys, passwords, tokens, private endpoints, or `.env` files.
- Built-in commands do not send collected page data to any server.
- Storage and cookie inspection is intentionally limited to key/name listing.
- Do not add commands that extract credentials, bypass authentication, or access data the current user is not authorized to view.

## Custom commands
Commands added with `bf.add()` run your own code in the page context and live only until the page reloads. Command and alias names are validated so they cannot overwrite built-in commands or JavaScript object internals, but the handler itself is trusted code: only add handlers you wrote or have reviewed.

## Running commands
JavaScript pasted into DevTools runs with the privileges of the page context. Review the source before running it. Do not paste unknown scripts from strangers.

## Reporting
If you find a security issue, do not publish exploit details in a public issue. Contact the repository maintainer privately through GitHub's security reporting feature if enabled, or ask the maintainer for a private reporting channel.

## URL redaction

Commands that display URLs redact values for common sensitive query and fragment parameter names, including token, secret, password, session, API key, signature, credential, authorization code and ticket variants. Redaction is best-effort: arbitrary secrets embedded in URL paths or under unrecognized parameter names may remain visible. Treat page output as potentially sensitive.

Storage getters are accessed independently and failures are reported without aborting the command. Installation is aborted if either global name (`bf` or `__BF_CONSOLE__`) is already present.
