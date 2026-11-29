# Security notes

BF Console is designed as a local, manually loaded DevTools helper.

## Data handling
- The project contains no API keys, passwords, tokens, private endpoints, or `.env` files.
- Built-in commands do not send collected page data to any server.
- Storage and cookie inspection is intentionally limited to key/name listing.
- Do not add commands that extract credentials, bypass authentication, or access data the current user is not authorized to view.

## Running commands
JavaScript pasted into DevTools runs with the privileges of the page context. Review the source before running it. Do not paste unknown scripts from strangers.

## Reporting
If you find a security issue, do not publish exploit details in a public issue. Contact the repository maintainer privately through GitHub's security reporting feature if enabled, or ask the maintainer for a private reporting channel.
